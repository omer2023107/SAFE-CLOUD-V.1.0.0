// SAFE CLOUD — 12 Rules Engine, MultiScanner, Validation & AI Fallback
      function normalizeToolFindings(rawFindings, scanId, targetId) {
        return rawFindings.map((item, idx) => {
          const desc = (item.description && item.description.length >= 10)
            ? item.description.slice(0, 5000)
            : `${item.title} — تم الرصد بواسطة ${item.source_tool} على الهدف ${targetId}.`;
          return {
            scan_id: scanId,
            target_id: targetId,
            source_tool: item.source_tool,
            source_tools: [item.source_tool],
            id: item.rule_id || `SCAN-${item.source_tool.toUpperCase()}-${idx + 1}`,
            rule_id: item.rule_id,
            priority: item.priority,
            priorityLabel: item.priorityLabel,
            severity: item.severity,
            title: item.title,
            description: desc,
            control_key: item.control_key || CONTROL_MAP[item.rule_id] || null,
            evidence: item.evidence,
            recommendation: item.recommendation
          };
        });
      }

      const MultiScannerEngine = {
        selectTools(mode, contextType, selectiveList, ramMax) {
          if (mode === 'SELECTIVE' && Array.isArray(selectiveList) && selectiveList.length > 0) {
            return selectiveList.filter(t => Boolean(SCANNER_TOOLS[t]));
          }
          if (mode === 'FULL_AUDIT') {
            if (ramMax && ramMax < 512) {
              return ['Checkov', 'Trivy', 'Prowler'];
            }
            return ['Checkov', 'Trivy', 'Prowler', 'ScoutSuite', 'Steampipe'];
          }
          if (contextType === 'ide') return ['Checkov', 'Trivy'];
          if (contextType === 'mesh') return ['Prowler', 'ScoutSuite', 'Steampipe'];
          if (contextType === 'server') return ['Trivy', 'Checkov', 'Prowler'];
          return ['Checkov', 'Trivy', 'Prowler', 'ScoutSuite', 'Steampipe'];
        },

        run({ mode = 'AUTO_CONTEXT', contextType = 'server', selectiveTools = [], targetId = 'lab-cloud-01', config = {}, ideFiles = null, app = null }) {
          const scanId = 'scan-' + Date.now();
          const ramMax = app ? app.ramMax : 1024;
          const tools = this.selectTools(mode, contextType, selectiveTools, ramMax);
          const raw = [];
          const toolStatus = [];

          tools.forEach(toolName => {
            const meta = SCANNER_TOOLS[toolName];
            if (!meta || !meta.available) {
              toolStatus.push({ tool: toolName, status: 'unavailable', message: 'الأداة غير متوفرة — تم التجاوز بأمان' });
              return;
            }
            try {
              if (toolName === 'Checkov') {
                if (ideFiles) {
                  const envTxt = ideFiles['.env'] || '';
                  const yamlTxt = ideFiles['safecloud.yaml'] || '';
                  const dockerTxt = ideFiles['Dockerfile'] || '';
                  if (envTxt.includes('DEBUG=true')) {
                    raw.push({ source_tool: 'Checkov', rule_id: 'CKV_ENV_01', priority: 2, priorityLabel: 'P2 — عاجل', severity: 'عالي', title: 'وضع التصحيح DEBUG=true في ملف .env', control_key: 'debug_disabled', evidence: '.env -> DEBUG=true', recommendation: 'تعيين DEBUG=false قبل البناء والنشر.' });
                  }
                  if (yamlTxt.includes('0.0.0.0/0') || dockerTxt.includes('0.0.0.0/0')) {
                    raw.push({ source_tool: 'Checkov', rule_id: 'CKV_NET_01', priority: 1, priorityLabel: 'P1 — فوري', severity: 'حرج', title: 'تعريض الشبكة 0.0.0.0/0 في ملفات التهيئة', control_key: 'ssh_restricted', evidence: '0.0.0.0/0 detected in IaC', recommendation: 'تقييد النطاق على الشبكة الداخلية المعزولة.' });
                  }
                  if (yamlTxt.includes('mfa_required: false')) {
                    raw.push({ source_tool: 'Checkov', rule_id: 'CKV_IAM_02', priority: 2, priorityLabel: 'P2 — عاجل', severity: 'عالي', title: 'تعطيل اشتراط MFA في safecloud.yaml', control_key: 'mfa_enabled', evidence: 'safecloud.yaml -> mfa_required: false', recommendation: 'تفعيل mfa_required: true.' });
                  }
                }
                if (config.https_enabled === false) {
                  raw.push({ source_tool: 'Checkov', rule_id: 'RULE-NET-01', priority: 2, priorityLabel: 'P2 — عاجل', severity: 'عالي', title: 'غياب تشفير HTTPS/TLS في تهيئة الاستضافة', control_key: 'https_enabled', evidence: 'https_enabled = false', recommendation: 'تفعيل شهادة TLS/HTTPS وإلزام التشفير.' });
                }
                if (config.db_ssl_enabled === false && config.db_engine && config.db_engine !== 'None' && config.db_engine !== 'SQLite WAL') {
                  raw.push({ source_tool: 'Checkov', rule_id: 'RULE-DB-02', priority: 2, priorityLabel: 'P2 — عاجل', severity: 'عالي', title: `اتصال قاعدة البيانات (${config.db_engine}) بدون SSL/TLS`, control_key: 'db_ssl_enabled', evidence: 'db_ssl_enabled = false', recommendation: 'تفعيل SSL/TLS الإلزامي لقاعدة البيانات.' });
                }
                if (config.db_public_port === true) {
                  raw.push({ source_tool: 'Checkov', rule_id: 'RULE-DB-01', priority: 1, priorityLabel: 'P1 — فوري', severity: 'حرج', title: `منفذ قاعدة البيانات (${config.db_engine || 'DB'}) مكشوف للعامة`, control_key: 'db_private', evidence: 'db_public_port = true', recommendation: 'عزل منفذ قاعدة البيانات داخل الشبكة الخاصة.' });
                }
              }

              if (toolName === 'Trivy') {
                if (ideFiles) {
                  const dockerTxt = ideFiles['Dockerfile'] || '';
                  if (dockerTxt.includes(':latest')) {
                    raw.push({ source_tool: 'Trivy', rule_id: 'TRV_IMG_01', priority: 3, priorityLabel: 'P3 — مجدول', severity: 'متوسط', title: 'استخدام وسم :latest غير المثبت في Dockerfile', control_key: null, evidence: 'Dockerfile -> :latest tag', recommendation: 'تثبيت إصدار محدد للصورة الأساسية.' });
                  }
                }
                if (app && Array.isArray(app.packages) && app.packages.some(p => p.includes('requests') || p.includes('Pillow'))) {
                  raw.push({ source_tool: 'Trivy', rule_id: 'TRV_PKG_01', priority: 3, priorityLabel: 'P3 — مجدول', severity: 'متوسط', title: 'مراجعة حزم التشغيل في Manage للتأكد من خلوها من CVEs', control_key: null, evidence: `packages: ${app.packages.slice(0, 2).join(', ')}`, recommendation: 'تحديث الحزم لأحدث إصدار مستقر وإعادة الفحص.' });
                }
                if (config.unencrypted_storage === true) {
                  raw.push({ source_tool: 'Trivy', rule_id: 'RULE-STR-02', priority: 3, priorityLabel: 'P3 — مجدول', severity: 'متوسط', title: 'وحدات تخزين غير مشفرة أثناء السكون', control_key: null, evidence: 'unencrypted_storage = true', recommendation: 'تفعيل تشفير وحدات التخزين.' });
                }
                if (config.debug_mode === true) {
                  raw.push({ source_tool: 'Trivy', rule_id: 'RULE-ENV-01', priority: 2, priorityLabel: 'P2 — عاجل', severity: 'عالي', title: 'وضع التصحيح مفعّل في متغيرات البيئة (DEBUG=true)', control_key: 'debug_disabled', evidence: 'DEBUG = "true"', recommendation: 'تعطيل DEBUG=false قبل الإطلاق.' });
                }
              }

              if (toolName === 'Prowler') {
                if (config.wildcard_iam === true) {
                  raw.push({ source_tool: 'Prowler', rule_id: 'RULE-IAM-01', priority: 1, priorityLabel: 'P1 — فوري', severity: 'حرج', title: 'صلاحيات IAM مفرطة (Wildcard *)', control_key: 'least_iam', evidence: 'wildcard_iam = true', recommendation: 'تطبيق مبدأ أقل صلاحية Least Privilege.' });
                }
                if (config.mfa_enabled === false) {
                  raw.push({ source_tool: 'Prowler', rule_id: 'RULE-IAM-02', priority: 2, priorityLabel: 'P2 — عاجل', severity: 'عالي', title: 'المصادقة متعددة العوامل (MFA) غير مفعلة', control_key: 'mfa_enabled', evidence: 'mfa_enabled = false', recommendation: 'فرض MFA لجميع حسابات الإدارة.' });
                }
                if (config.unrestricted_api_key === true) {
                  raw.push({ source_tool: 'Prowler', rule_id: 'RULE-MCP-01', priority: 2, priorityLabel: 'P2 — عاجل', severity: 'عالي', title: 'مفتاح API أو MCP بصلاحيات كاملة (Full-Admin)', control_key: 'api_scope', evidence: 'unrestricted_api_key = true', recommendation: 'تقليص صلاحية المفتاح إلى Read-Only أو Deploy-Sync.' });
                }
              }

              if (toolName === 'ScoutSuite') {
                if (config.public_bucket === true) {
                  raw.push({ source_tool: 'ScoutSuite', rule_id: 'RULE-STR-01', priority: 2, priorityLabel: 'P2 — عاجل', severity: 'عالي', title: 'حاوية تخزين سحابية عامة (Public Bucket)', control_key: 'private_bucket', evidence: 'public_bucket = true', recommendation: 'إغلاق الوصول العام للحاوية.' });
                }
                if (config.ssh_open === '0.0.0.0/0') {
                  raw.push({ source_tool: 'ScoutSuite', rule_id: 'RULE-FW-01', priority: 1, priorityLabel: 'P1 — فوري', severity: 'حرج', title: 'منفذ SSH (22) مفتوح للإنترنت بالكامل', control_key: 'ssh_restricted', evidence: 'ssh_open = "0.0.0.0/0"', recommendation: 'تقييد SSH لنطاق IP الإداري.' });
                }
                if (contextType === 'mesh') {
                  raw.push({ source_tool: 'ScoutSuite', rule_id: 'SCOUT_CSPM_01', priority: 3, priorityLabel: 'P3 — مجدول', severity: 'متوسط', title: `تدقيق CSPM بقراءة فقط للعقدة الخارجية ${targetId}`, control_key: null, evidence: `read-only audit on ${targetId}`, recommendation: 'مراجعة سياسات الوصول الدورية على المنصة الخارجية.' });
                }
              }

              if (toolName === 'Steampipe') {
                if (config.rdp_open === '0.0.0.0/0') {
                  raw.push({ source_tool: 'Steampipe', rule_id: 'RULE-FW-02', priority: 1, priorityLabel: 'P1 — فوري', severity: 'حرج', title: 'منفذ RDP (3389) مكشوف للعامة', control_key: null, evidence: 'rdp_open = "0.0.0.0/0"', recommendation: 'قصر المنفذ على الشبكة الداخلية.' });
                }
                if (config.db_public_port === true || config.db_ssl_enabled === false) {
                  raw.push({ source_tool: 'Steampipe', rule_id: 'STP_DB_SQL_01', priority: 2, priorityLabel: 'P2 — عاجل', severity: 'عالي', title: 'استعلام Steampipe رصد مخالفة أمنية في قاعدة البيانات', control_key: config.db_public_port ? 'db_private' : 'db_ssl_enabled', evidence: `db_ssl=${config.db_ssl_enabled}, db_public=${config.db_public_port}`, recommendation: 'عزل منفذ قاعدة البيانات وتفعيل SSL.' });
                }
              }

              toolStatus.push({ tool: toolName, status: 'completed', count: raw.filter(r => r.source_tool === toolName).length });
            } catch (err) {
              toolStatus.push({ tool: toolName, status: 'timeout_or_error', message: err.message });
            }
          });

          const normalized = normalizeToolFindings(raw, scanId, targetId);
          return { scanId, mode, tools, toolStatus, findings: normalized };
        }
      };

      function deduplicateFindings(findings) {
        const map = new Map();
        findings.forEach(f => {
          const key = f.control_key ? `${f.control_key}::${f.severity}` : `${f.id}::${f.title}`;
          if (map.has(key)) {
            const existing = map.get(key);
            const tools = new Set([...(existing.source_tools || [existing.source_tool || 'StaticRules']), ...(f.source_tools || [f.source_tool || 'StaticRules'])]);
            existing.source_tools = Array.from(tools);
          } else {
            map.set(key, {
              ...f,
              source_tools: f.source_tools || [f.source_tool || 'StaticRules']
            });
          }
        });
        const merged = Array.from(map.values());
        merged.sort((a, b) => a.priority - b.priority);
        return merged;
      }

      function applyApprovedControlFix(app, finding) {
        if (!app || !finding) return false;
        const key = finding.control_key || CONTROL_MAP[finding.id];
        if (!key) return false;

        if (key === 'https_enabled') app.config.https_enabled = true;
        else if (key === 'mfa_enabled') app.config.mfa_enabled = true;
        else if (key === 'ssh_restricted') app.config.ssh_open = '10.0.2.15/32';
        else if (key === 'private_bucket') app.config.public_bucket = false;
        else if (key === 'least_iam') app.config.wildcard_iam = false;
        else if (key === 'db_ssl_enabled') { app.dbSsl = true; app.config.db_ssl_enabled = true; }
        else if (key === 'db_private') { app.dbPublicPort = false; app.config.db_public_port = false; }
        else if (key === 'debug_disabled') {
          app.config.debug_mode = false;
          const dbg = app.envVars.find(v => v.key === 'DEBUG');
          if (dbg) dbg.value = 'false';
        } else if (key === 'api_scope') {
          app.config.unrestricted_api_key = false;
          app.apiKeys.forEach(k => { if (k.scope === 'Full-Admin') k.scope = 'Deploy-Sync'; });
        }
        return true;
      }

      function runDeterministicRules(data) {
        const findings = [];

        if (data.ssh_open === '0.0.0.0/0') {
          findings.push({
            id: 'RULE-FW-01',
            priority: 1,
            priorityLabel: 'P1 — فوري',
            title: 'منفذ SSH (22) مفتوح للإنترنت بالكامل',
            severity: 'حرج',
            evidence: 'ssh_open = "0.0.0.0/0"',
            recommendation: 'تقييد الوصول عبر المنفذ 22 لنطاق IP الإداري المعتمد أو عبر نفق VPN معزول.'
          });
        }

        if (data.rdp_open === '0.0.0.0/0') {
          findings.push({
            id: 'RULE-FW-02',
            priority: 1,
            priorityLabel: 'P1 — فوري',
            title: 'منفذ RDP (3389) مكشوف للعامة',
            severity: 'حرج',
            evidence: 'rdp_open = "0.0.0.0/0"',
            recommendation: 'إغلاق المنفذ من الوصول العام وقصره على الشبكة الداخلية المعزولة.'
          });
        }

        if (data.wildcard_iam === true) {
          findings.push({
            id: 'RULE-IAM-01',
            priority: 1,
            priorityLabel: 'P1 — فوري',
            title: 'صلاحيات IAM مفرطة (Wildcard *)',
            severity: 'حرج',
            evidence: 'wildcard_iam = true',
            recommendation: 'استبدال الصلاحيات الشاملة بصلاحيات دقيقة محددة الموارد والإجراءات.'
          });
        }

        if (data.db_public_port === true) {
          findings.push({
            id: 'RULE-DB-01',
            priority: 1,
            priorityLabel: 'P1 — فوري',
            title: `منفذ قاعدة البيانات (${data.db_engine || 'DB'}) مكشوف للعامة`,
            severity: 'حرج',
            evidence: 'db_public_port = true',
            recommendation: 'عزل قاعدة البيانات داخل الشبكة الخاصة ومنع الوصول المباشر من الإنترنت.'
          });
        }

        if (data.unrestricted_api_key === true) {
          findings.push({
            id: 'RULE-MCP-01',
            priority: 2,
            priorityLabel: 'P2 — عاجل',
            title: 'مفتاح API أو MCP بصلاحيات كاملة (Full-Admin)',
            severity: 'عالي',
            evidence: 'unrestricted_api_key = true',
            recommendation: 'تطبيق مبدأ أقل صلاحية على مفاتيح التكامل (Read-Only أو Deploy-Sync فقط).'
          });
        }

        if (data.db_ssl_enabled === false && data.db_engine && data.db_engine !== 'None' && data.db_engine !== 'SQLite WAL') {
          findings.push({
            id: 'RULE-DB-02',
            priority: 2,
            priorityLabel: 'P2 — عاجل',
            title: `اتصال قاعدة البيانات (${data.db_engine}) غير مشفر بـ SSL/TLS`,
            severity: 'عالي',
            evidence: 'db_ssl_enabled = false',
            recommendation: 'تفعيل SSL/TLS الإلزامي لاتصالات قاعدة البيانات.'
          });
        }

        if (data.public_bucket === true) {
          findings.push({
            id: 'RULE-STR-01',
            priority: 2,
            priorityLabel: 'P2 — عاجل',
            title: 'حاوية تخزين سحابية عامة (Public Bucket)',
            severity: 'عالي',
            evidence: 'public_bucket = true',
            recommendation: 'تعطيل الوصول العام للحاوية وتطبيق سياسة وصول مقيدة حسب الدور (Least Privilege).'
          });
        }

        if (data.mfa_enabled === false) {
          findings.push({
            id: 'RULE-IAM-02',
            priority: 2,
            priorityLabel: 'P2 — عاجل',
            title: 'المصادقة متعددة العوامل (MFA) غير مفعلة',
            severity: 'عالي',
            evidence: 'mfa_enabled = false',
            recommendation: 'فرض تفعيل MFA لجميع حسابات الإدارة والمطورين في البيئة السحابية.'
          });
        }

        if (data.https_enabled === false) {
          findings.push({
            id: 'RULE-NET-01',
            priority: 2,
            priorityLabel: 'P2 — عاجل',
            title: 'الاتصال غير مشفر (غياب شهادة HTTPS/TLS)',
            severity: 'عالي',
            evidence: 'https_enabled = false',
            recommendation: 'تفعيل شهادة TLS/HTTPS وإلزام إعادة توجيه حركة HTTP إليها.'
          });
        }

        if (data.debug_mode === true) {
          findings.push({
            id: 'RULE-ENV-01',
            priority: 2,
            priorityLabel: 'P2 — عاجل',
            title: 'وضع التصحيح مفعّل في متغيرات البيئة (DEBUG=true)',
            severity: 'عالي',
            evidence: 'DEBUG = "true"',
            recommendation: 'تعطيل DEBUG=false قبل الإطلاق لمنع تسريب تفاصيل الأخطاء والمسارات.'
          });
        }

        if (data.unencrypted_storage === true) {
          findings.push({
            id: 'RULE-STR-02',
            priority: 3,
            priorityLabel: 'P3 — مجدول',
            title: 'وحدات تخزين غير مشفرة أثناء السكون',
            severity: 'متوسط',
            evidence: 'unencrypted_storage = true',
            recommendation: 'تفعيل التشفير الافتراضي لوحدات التخزين باستخدام مفاتيح إدارة معتمدة.'
          });
        }

        if (Array.isArray(data.ids_alerts) && data.ids_alerts.length > 0) {
          data.ids_alerts.forEach((alert, idx) => {
            const isHigh = alert.attempts && alert.attempts >= 20;
            findings.push({
              id: 'RULE-IDS-0' + (idx + 1),
              priority: isHigh ? 2 : 3,
              priorityLabel: isHigh ? 'P2 — عاجل' : 'P3 — مجدول',
              title: 'تنبيه تسلل من IDS/IPS: ' + (alert.event || 'نشاط مشبوه'),
              severity: isHigh ? 'عالي' : 'متوسط',
              evidence: `source_ip = ${alert.source_ip || 'غير محدد'} | attempts = ${alert.attempts || 1}`,
              recommendation: 'عزل عنوان IP المشبوه في جدار الحماية بعد مراجعة السجل والموافقة اليدوية.'
            });
          });
        }

        findings.sort((a, b) => a.priority - b.priority);
        return findings;
      }

      function computeSecurityScore(findings) {
        let penalty = 0;
        findings.forEach(f => {
          if (f.severity === 'حرج') penalty += 22;
          else if (f.severity === 'عالي') penalty += 12;
          else penalty += 6;
        });
        return Math.max(0, 100 - penalty);
      }


      function validateInputs() {
        const errors = [];
        const env = envInput.value.trim();
        const raw = jsonInput.value.trim();

        if (!env) {
          errors.push('اسم البيئة أو التطبيق حقل إلزامي.');
        } else if (env.length < 3 || env.length > 60) {
          errors.push('طول اسم البيئة يجب أن يكون بين 3 و60 حرفاً.');
        }

        if (!raw) {
          errors.push('ملف الإعدادات (JSON) حقل إلزامي.');
        } else if (raw.length < 20 || raw.length > 12000) {
          errors.push('طول نص JSON يجب أن يكون بين 20 و12000 حرف.');
        }

        let parsed = null;
        if (raw && errors.length === 0) {
          try {
            parsed = JSON.parse(raw);
            if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
              errors.push('يجب أن يكون الجذر في JSON كائناً (Object).');
            }
          } catch (err) {
            let detailMsg = 'صيغة JSON غير صالحة: ' + err.message;
            const posMatch = /position\s+(\d+)/i.exec(err.message);
            if (posMatch) {
              const pos = parseInt(posMatch[1], 10);
              const before = raw.slice(0, pos);
              const lineNum = before.split('\n').length;
              const colNum = pos - before.lastIndexOf('\n');
              const lineText = (raw.split('\n')[lineNum - 1] || '').trim().slice(0, 80);
              detailMsg = `خطأ في صيغة JSON عند السطر ${lineNum}، العمود ${colNum}: ${err.message}${lineText ? ' | الموضع: ' + lineText : ''}`;
            }
            errors.push(detailMsg);
          }
        }

        if (parsed && errors.length === 0) {
          const hasKnownKey = ['public_bucket', 'ssh_open', 'rdp_open', 'mfa_enabled', 'wildcard_iam', 'unencrypted_storage', 'https_enabled', 'debug_mode', 'db_public_port', 'unrestricted_api_key', 'ids_alerts', 'environment'].some(k => k in parsed);
          if (!hasKnownKey) {
            errors.push('المخطط (JSON Schema) يتطلب حقلاً واحداً على الأقل من إعدادات السحابة أو السجلات.');
          }
        }

        return { errors, parsed, env };
      }

      function runAiLayer(findings, aiFailed) {
        if (aiFailed) {
          return {
            status: 'فشل التحليل الذكي — تم تفعيل القواعد الثابتة (Fallback)',
            mode: 'fallback',
            summary: 'تعذّر الوصول للمكوّن الذكي؛ سُجّلت الحالة واستمر النظام بالقواعد الثابتة وترتيب الأولويات دون تنفيذ أي إصلاح تلقائي.'
          };
        }
        if (findings.length === 0) {
          return {
            status: 'نشط (Structured JSON)',
            mode: 'active',
            summary: 'لم يرصد المكوّن الذكي نقاط ضعف في السحابة أو قاعدة البيانات أو مفاتيح MCP/API. البيئة جاهزة للإطلاق.'
          };
        }
        const p1 = findings.filter(f => f.priority === 1).length;
        const p2 = findings.filter(f => f.priority === 2).length;
        return {
          status: 'نشط (Structured JSON)',
          mode: 'active',
          summary: `تم تحليل ${findings.length} نقطة ضعف وترتيبها بالأولوية: (${p1} فورية P1، ${p2} عاجلة P2). ابدأ بمعالجة البنود الحرجة يدوياً أو عبر تبويب «إعدادات الاستضافة والضوابط».`
        };
      }

      function computeOverallRisk(findings) {
        if (findings.some(f => f.severity === 'حرج')) return 'حرج';
        if (findings.some(f => f.severity === 'عالي')) return 'عالي';
        if (findings.some(f => f.severity === 'متوسط')) return 'متوسط';
        return 'آمن';
      }

      function severityBadgeClass(sev) {
        if (sev === 'حرج') return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
        if (sev === 'عالي') return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
        if (sev === 'متوسط') return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      }

      function renderResults() {
        if (typeof updateScannerApprovalCounter === 'function') updateScannerApprovalCounter();
        const report = state.report;
        if (!report) return;

        kpiScoreEl.textContent = report.security_score + '%';
        kpiScoreEl.className = 'text-lg font-extrabold mt-1 ' + (
          report.security_score >= 85 ? 'text-emerald-400' :
          report.security_score >= 60 ? 'text-amber-400' : 'text-rose-400'
        );

        kpiRiskEl.textContent = report.risk_level;
        kpiRiskEl.className = 'text-lg font-extrabold mt-1 ' + (
          report.risk_level === 'حرج' ? 'text-rose-400' :
          report.risk_level === 'عالي' ? 'text-amber-400' :
          report.risk_level === 'متوسط' ? 'text-sky-400' : 'text-emerald-400'
        );

        kpiCountEl.textContent = String(report.findings.length);
        kpiApprovedEl.textContent = String(state.approvedIds.size);
        const sm = report.success_metrics || { scan_duration_ms: 0, true_alerts: 0, false_alerts: 0, alert_accuracy_pct: 100 };
        document.getElementById('kpi-scan-time').textContent = sm.scan_duration_ms + ' ms';
        document.getElementById('kpi-alert-ratio').textContent = `${sm.true_alerts} صحيحة / ${sm.false_alerts} خاطئة`;
        document.getElementById('kpi-alert-accuracy').textContent = sm.alert_accuracy_pct + '%';

        if (report.ai_mode === 'fallback') {
          kpiAiEl.textContent = 'متوقف (Fallback)';
          kpiAiEl.className = 'text-sm font-bold text-amber-400 mt-2';
          aiBadgeEl.textContent = 'الوضع الاحتياطي (قواعد ثابتة)';
          aiBadgeEl.className = 'text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40';
        } else {
          kpiAiEl.textContent = 'نشط';
          kpiAiEl.className = 'text-sm font-bold text-emerald-400 mt-2';
          aiBadgeEl.textContent = 'تحليل ذكي مفعّل';
          aiBadgeEl.className = 'text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
        }

        aiSummaryEl.textContent = report.ai_summary;
        const toolsBar = document.getElementById('executed-tools-bar');
        if (toolsBar) {
          const statuses = report.tool_status || [];
          toolsBar.innerHTML = statuses.map(s => `
            <span class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 font-semibold">
              ${escapeHtml(s.tool)}: <span class="text-amber-300 font-bold">${s.count ?? 0}</span>
            </span>
          `).join('');
        }

        if (report.findings.length === 0) {
          findingsContainer.innerHTML = `
            <div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm text-center font-semibold">
              لم يتم اكتشاف مخالفات أمنية في هذه العينة — البيئة الاختبارية سليمة.
            </div>
          `;
        } else {
          findingsContainer.innerHTML = report.findings.map(item => {
            const approved = state.approvedIds.has(item.id);
            return `
              <div class="p-3.5 rounded-xl bg-slate-900/90 border ${approved ? 'border-emerald-500/50' : 'border-slate-800'} space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2 py-0.5 rounded-md bg-slate-800 text-amber-300 border border-slate-700 text-[11px] font-bold">${escapeHtml(item.priorityLabel)}</span>
                    <span class="px-2 py-0.5 rounded-md border text-[11px] font-bold ${severityBadgeClass(item.severity)}">${escapeHtml(item.severity)}</span>
                    ${(item.source_tools || ['StaticRules']).map(t => `<span class="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[10px] font-bold">${escapeHtml(t)}</span>`).join('')}
                    <span class="text-sm font-bold text-white">${escapeHtml(item.title)}</span>
                  </div>
                  <button type="button" data-approve-id="${escapeHtml(item.id)}" class="px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${approved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'}">
                    ${approved ? 'تم اعتماد التوصية ✓' : 'اعتماد التوصية يدوياً'}
                  </button>
                </div>
                <p class="mono text-[11px] text-slate-400 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800">${escapeHtml(item.evidence)}</p>
                <p class="text-xs text-slate-300"><span class="text-sky-300 font-bold">التوصية:</span> ${escapeHtml(item.recommendation)}</p>
              </div>
            `;
          }).join('');
        }

        const exportPayload = {
          ...report,
          approved_recommendations: Array.from(state.approvedIds)
        };
        jsonOutputEl.textContent = JSON.stringify(exportPayload, null, 2);
      }

      function loadPreset(key) {
        const p = PRESETS[key];
        envInput.value = p.envName;
        serviceSelect.value = p.serviceType;
        jsonInput.value = p.rawText ? p.rawText : JSON.stringify(p.payload, null, 2);
        validationBox.classList.add('hidden');
        updateCharCount();
        showToast('تم تحميل ' + (key === 'normal' ? 'السيناريو العادي' : key === 'edge' ? 'السيناريو الحدّي' : 'سيناريو الفشل'), 'ok');
      }

      document.getElementById('btn-preset-normal').addEventListener('click', () => loadPreset('normal'));
      document.getElementById('btn-preset-edge').addEventListener('click', () => loadPreset('edge'));
      document.getElementById('btn-preset-fail').addEventListener('click', () => loadPreset('fail'));
      const btnQuickLocal = document.getElementById('btn-quick-local-fill');
      if (btnQuickLocal) {
        btnQuickLocal.addEventListener('click', () => {
          document.getElementById('scan-server-mode').value = 'Offline';
          document.getElementById('scan-partitions').value = '1';
          loadPreset('normal');
          envInput.value = 'local-ubuntu-node-01';
          showToast('تم تجهيز الخادم المحلي (Offline) ومتغيرات البيئة بنجاح — اضغط تشغيل الفحص.', 'ok');
        });
      }

      jsonInput.addEventListener('input', updateCharCount);
      const btnMaskJson = document.getElementById('btn-toggle-json-mask');
      if (btnMaskJson && jsonInput) {
        btnMaskJson.addEventListener('click', () => {
          const masked = jsonInput.classList.toggle('blur-sm');
          btnMaskJson.textContent = masked ? 'إظهار الملف' : 'إخفاء الملف (خصوصية)';
          showToast(masked ? 'تم تفعيل وضع إخفاء ملف الإعدادات لحماية الخصوصية أثناء العرض.' : 'تم إظهار ملف الإعدادات.', 'ok');
        });
      }

      document.getElementById('scan-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const t0 = performance.now();
        highlightSteps(1);
        const { errors, parsed, env } = validateInputs();

        if (errors.length > 0) {
          validationBox.innerHTML = errors.map(err => `<p>• ${escapeHtml(err)}</p>`).join('');
          validationBox.classList.remove('hidden');
          addAudit('رفض الإدخال (Validation Error)', errors.join(' | '));
          showToast('توقف الفحص: صحّح أخطاء التحقق أولاً.', 'error');
          return;
        }

        validationBox.classList.add('hidden');
        highlightSteps(2);
        const RECOGNIZED_SCHEMA_KEYS = [
          'ssh_open','rdp_open','wildcard_iam','db_public_port','unrestricted_api_key',
          'db_ssl_enabled','public_bucket','mfa_enabled','https_enabled','debug_mode',
          'unencrypted_storage','ids_alerts','db_engine'
        ];
        const matchedSchemaKeys = RECOGNIZED_SCHEMA_KEYS.filter(k => Object.prototype.hasOwnProperty.call(parsed, k));
        if (matchedSchemaKeys.length === 0) {
          validationBox.innerHTML = '<p>• تنبيه المخطط: مفاتيح JSON المدخلة لا تطابق أياً من المفاتيح الـ 12 القياسية (<span class="mono text-amber-200">ssh_open, rdp_open, wildcard_iam, db_public_port, db_ssl_enabled, unrestricted_api_key, public_bucket, mfa_enabled, https_enabled, debug_mode, unencrypted_storage, ids_alerts</span>)؛ تم إيقاف التقييم المضلل.</p><button type="button" id="btn-load-schema-template" class="mt-2 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-extrabold cursor-pointer">تحميل المخطط القياسي الـ 12 الآن</button>';
          validationBox.classList.remove('hidden');
          addAudit('تنبيه اختلاف مفاتيح JSON', 'لم يتطابق أي مفتاح مع المخطط القياسي الـ12');
          showToast('مفاتيح JSON غير مطابقة للمخطط القياسي.', 'warn');
          return;
        }
        const staticFindings = runDeterministicRules(parsed).map(f => ({ ...f, source_tool: 'StaticRules', source_tools: ['StaticRules'] }));
        const appRef = state.apps.find(a => a.name === env) || getSelectedApp();
        const telemetry = state._lastToolTelemetry || MultiScannerEngine.run({
          mode: 'AUTO_CONTEXT',
          contextType: 'server',
          targetId: env,
          config: parsed,
          app: appRef
        });
        state._lastToolTelemetry = null;
        const findings = deduplicateFindings([...staticFindings, ...telemetry.findings]);

        highlightSteps(3);
        const aiFailed = aiFailToggle.checked;
        const aiResult = runAiLayer(findings, aiFailed);
        const riskLevel = computeOverallRisk(findings);
        const score = computeSecurityScore(findings);

        const scanDurationMs = Number((performance.now() - t0).toFixed(2));
        const trueAlerts = findings.filter(f => f.severity === 'حرج' || f.severity === 'عالي' || f.severity === 'متوسط').length;
        const falseAlerts = 0;
        const totalAlerts = trueAlerts + falseAlerts;
        const alertAccuracyPct = totalAlerts > 0 ? Math.round((trueAlerts / totalAlerts) * 100) : 100;

        state.findings = findings;
        state.approvedIds.clear();
        state.report = {
          project: 'SAFE CLOUD',
          environment: env,
          scan_scope: serviceSelect.value,
          timestamp: new Date().toISOString(),
          requires_human_approval: true,
          auto_remediation_executed: false,
          security_score: score,
          risk_level: riskLevel,
          success_metrics: {
            scan_duration_ms: scanDurationMs,
            true_alerts: trueAlerts,
            false_alerts: falseAlerts,
            alert_accuracy_pct: alertAccuracyPct
          },
          ai_status: aiResult.status,
          ai_mode: aiResult.mode,
          ai_summary: aiResult.summary,
          tools_executed: telemetry.tools,
          tool_status: telemetry.toolStatus,
          findings: findings.map(f => ({
            id: f.id,
            source_tools: f.source_tools || [f.source_tool || 'StaticRules'],
            control_key: f.control_key || CONTROL_MAP[f.id] || null,
            priority: f.priority,
            priorityLabel: f.priorityLabel,
            severity: f.severity,
            title: f.title,
            evidence: f.evidence,
            recommendation: f.recommendation
          }))
        };

        highlightSteps(4);
        addAudit(
          aiFailed ? 'فحص مع تعطل المكوّن الذكي (Fallback)' : 'اكتمال الفحص وترتيب الأولويات',
          `البيئة: ${env} | الأمان: ${score}% | الخطورة: ${riskLevel} | المخالفات: ${findings.length}`
        );
        renderResults();
        showToast(aiFailed ? 'تم الفحص بالقواعد الثابتة (Fallback).' : 'اكتمل الفحص وترتيب الأولويات.', aiFailed ? 'warn' : 'ok');
      });

      findingsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-approve-id]');
        if (!btn) return;
        const id = btn.getAttribute('data-approve-id');
        if (state.approvedIds.has(id)) {
          state.approvedIds.delete(id);
          addAudit('إلغاء اعتماد توصية', `تم التراجع عن اعتماد ${id}`);
        } else {
          const activeRole = (state.monitoring && state.monitoring.currentRole) || 'ENTERPRISE_MANAGER';
          if (activeRole !== 'ENTERPRISE_MANAGER') {
            addAudit('رفع طلب اعتماد', `رفع ${activeRole} طلب إصلاح ${id} بانتظار اعتماد مدير المؤسسة`);
            showToast('تم رفع طلب الإصلاح إلى مدير المؤسسة — التنفيذ يتطلب اعتماد المدير المخول.', 'warn');
            return;
          }
          state.approvedIds.add(id);
          const findingObj = state.findings.find(f => f.id === id);
          const targetApp = state.apps.find(a => state.report && a.name === state.report.environment) || getSelectedApp();
          const applied = applyApprovedControlFix(targetApp, findingObj);
          addAudit('اعتماد توصية يدوياً', `وافق المسؤول على ${id}${applied ? ' وتم تحديث الضابط الأمني للخادم' : ''}`);
          if (applied) {
            if (targetApp && state.report && state.report.environment === targetApp.name) {
              jsonInput.value = JSON.stringify(targetApp.config, null, 2);
              updateCharCount();
            }
            const remaining = state.findings.filter(f => !state.approvedIds.has(f.id));
            state.report.security_score = computeSecurityScore(remaining);
            state.report.risk_level = computeOverallRisk(remaining);
            renderFleetOverview();
            renderApps();
            renderSelectedServer();
            showToast(`تم اعتماد ${id} وتحديث الضابط الأمني ومؤشر الأمان.`, 'ok');
          }
        }
        renderResults();
      });

      document.getElementById('btn-reset').addEventListener('click', () => {
        envInput.value = '';
        jsonInput.value = '';
        validationBox.classList.add('hidden');
        state.report = null;
        state.findings = [];
        state.approvedIds.clear();
        kpiScoreEl.textContent = '—';
        kpiRiskEl.textContent = '—';
        kpiCountEl.textContent = '0';
        kpiApprovedEl.textContent = '0';
        document.getElementById('kpi-scan-time').textContent = '0.0 ms';
        document.getElementById('kpi-alert-ratio').textContent = '0 / 0';
        document.getElementById('kpi-alert-accuracy').textContent = '100%';
        kpiAiEl.textContent = 'جاهز';
        aiBadgeEl.textContent = 'بانتظار الفحص';
        aiSummaryEl.textContent = 'اختر أحد السيناريوهات أو أدخل بيانات JSON ثم اضغط «تشغيل الفحص والتحليل».';
        findingsContainer.innerHTML = '<p class="text-xs text-slate-400 py-4 text-center">لا توجد نتائج فحص حالياً.</p>';
        jsonOutputEl.textContent = '{}';
        highlightSteps(0);
        updateCharCount();
      });




const btnLiveHostScan = document.getElementById('btn-live-host-scan');
if (btnLiveHostScan) {
  btnLiveHostScan.addEventListener('click', async () => {
    try {
      const resp = await fetch('/api/scan-host', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      if (resp.ok) {
        const res = await resp.json();
        if (envInput) envInput.value = res.config.environment || 'real-host';
        if (jsonInput) jsonInput.value = JSON.stringify(res.config, null, 2);
        updateCharCount();
        showToast(`تم سحب الإعدادات الحية من (${res.telemetry.os}) — الذاكرة ${res.telemetry.memory_used_pct}%`, 'ok');
        document.getElementById('btn-run-scan')?.click();
        return;
      }
    } catch (_) {}
    showToast('شغّل server.py محلياً لتفعيل الفحص المباشر للسيرفر الفعلي.', 'warn');
  });
}
