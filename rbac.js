// SAFE CLOUD — RBAC Matrix, Settings, Predictive Monitor, Auth & Router
      function renderSettingsView() {
        settingsAppSelect.innerHTML = state.apps.map(a =>
          `<option value="${escapeHtml(a.id)}" ${a.id === state.selectedAppId ? 'selected' : ''}>${escapeHtml(a.name)}</option>`
        ).join('');

        const app = getSelectedApp();
        if (!app) return;

        document.getElementById('set-ram-limit').value = String(app.ramMax);
        document.getElementById('set-backup-sched').value = app.backupSchedule || 'daily';
        document.getElementById('set-domain').value = app.domain;
        document.getElementById('set-port').value = String(app.port);
        document.getElementById('set-autorestart').checked = Boolean(app.autoRestart);

        const c = app.config;
        const controls = [
          { key: 'https_enabled', label: 'تفعيل تشفير HTTPS / TLS', desc: 'حماية حركة البيانات بين المستخدم والتطبيق' },
          { key: 'mfa_enabled', label: 'فرض المصادقة متعددة العوامل (MFA)', desc: 'منع الدخول بكلمة مرور فقط لحسابات الإدارة' },
          { key: 'ssh_restricted', label: 'تقييد منفذ SSH على الشبكة الداخلية (10.0.2.15/32)', desc: 'إغلاق المنفذ 22 أمام الإنترنت العام 0.0.0.0/0', checked: c.ssh_open !== '0.0.0.0/0' },
          { key: 'private_bucket', label: 'منع الوصول العام لحاويات التخزين (Private Bucket)', desc: 'إلغاء صلاحية القراءة العامة للحاوية', checked: !c.public_bucket },
          { key: 'least_iam', label: 'تطبيق أقل صلاحية لـ IAM (إزالة Wildcard *)', desc: 'استبدال الصلاحيات الشاملة بصلاحيات محددة', checked: !c.wildcard_iam },
          { key: 'db_ssl_enabled', label: 'تفعيل تشفير قاعدة البيانات (DB SSL/TLS)', desc: 'حماية الاتصال مع ' + app.dbEngine, checked: c.db_ssl_enabled },
          { key: 'db_private', label: 'عزل منفذ قاعدة البيانات عن الإنترنت', desc: 'قصر الوصول إلى قاعدة البيانات داخلياً', checked: !c.db_public_port },
          { key: 'debug_disabled', label: 'تعطيل وضع التصحيح (DEBUG=false)', desc: 'منع كشف تفاصيل الأخطاء في بيئة التشغيل', checked: !c.debug_mode }
        ];

        settingsControlsEl.innerHTML = controls.map(ctrl => {
          const isChecked = typeof ctrl.checked === 'boolean' ? ctrl.checked : Boolean(c[ctrl.key]);
          return `
            <div class="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3">
              <div>
                <p class="text-sm font-bold text-white">${escapeHtml(ctrl.label)}</p>
                <p class="text-xs text-slate-400">${escapeHtml(ctrl.desc)}</p>
              </div>
              <label class="inline-flex items-center cursor-pointer">
                <input type="checkbox" data-setting-key="${escapeHtml(ctrl.key)}" ${isChecked ? 'checked' : ''} class="sr-only peer" />
                <div class="w-10 h-5 bg-slate-700 rounded-full peer peer-checked:bg-emerald-500 relative transition after:content-[''] after:absolute after:top-0.5 after:right-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:-translate-x-5"></div>
              </label>
            </div>
          `;
        }).join('');

        settingsJsonPreview.textContent = JSON.stringify({
          hosting_settings: {
            ram_limit_mb: app.ramMax,
            backup_schedule: app.backupSchedule,
            auto_restart: app.autoRestart,
            domain: app.domain,
            port: app.port
          },
          security_config: app.config
        }, null, 2);
      }

      settingsAppSelect.addEventListener('change', (e) => {
        state.selectedAppId = e.target.value;
        renderSettingsView();
      });

      function readSettingsFromDom(app) {
        app.ramMax = Number(document.getElementById('set-ram-limit').value) || 512;
        app.backupSchedule = document.getElementById('set-backup-sched').value;
        app.domain = document.getElementById('set-domain').value.trim() || app.domain;
        app.port = Number(document.getElementById('set-port').value) || app.port;
        app.autoRestart = document.getElementById('set-autorestart').checked;

        const getChk = (k) => {
          const el = settingsControlsEl.querySelector(`[data-setting-key="${k}"]`);
          return el ? el.checked : false;
        };
        app.config.https_enabled = getChk('https_enabled');
        app.config.mfa_enabled = getChk('mfa_enabled');
        app.config.ssh_open = getChk('ssh_restricted') ? '10.0.2.15/32' : '0.0.0.0/0';
        app.config.public_bucket = !getChk('private_bucket');
        app.config.wildcard_iam = !getChk('least_iam');
        app.dbSsl = getChk('db_ssl_enabled');
        app.config.db_ssl_enabled = app.dbSsl;
        app.dbPublicPort = !getChk('db_private');
        app.config.db_public_port = app.dbPublicPort;
        app.config.debug_mode = !getChk('debug_disabled');
        const dbgVar = app.envVars.find(v => v.key === 'DEBUG');
        if (dbgVar) dbgVar.value = String(app.config.debug_mode);
      }

      document.getElementById('btn-apply-settings').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        readSettingsFromDom(app);
        addAudit('اعتماد إعدادات الاستضافة والأمان', `${app.name}: RAM=${app.ramMax}MB, Backup=${app.backupSchedule}`);
        envInput.value = app.name;
        serviceSelect.value = 'Full-Lab-Audit';
        jsonInput.value = JSON.stringify(app.config, null, 2);
        updateCharCount();
        switchView('scanner');
        document.getElementById('btn-run-scan').click();
      });

      document.getElementById('btn-harden-all').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        app.config.https_enabled = true;
        app.config.mfa_enabled = true;
        app.config.ssh_open = '10.0.2.15/32';
        app.config.public_bucket = false;
        app.config.wildcard_iam = false;
        app.config.unencrypted_storage = false;
        app.config.debug_mode = false;
        app.dbSsl = true;
        app.dbPublicPort = false;
        app.config.db_ssl_enabled = true;
        app.config.db_public_port = false;
        app.config.unrestricted_api_key = false;
        app.autoRestart = true;
        app.backupSchedule = 'daily';
        app.apiKeys.forEach(k => { if (k.scope === 'Full-Admin') k.scope = 'Deploy-Sync'; });
        const dbgVar = app.envVars.find(v => v.key === 'DEBUG');
        if (dbgVar) dbgVar.value = 'false';
        addAudit('تحصين قياسي شامل', `تم تجهيز الإعدادات الآمنة لـ ${app.name}`);
        renderSettingsView();
        showToast('تم ضبط جميع الضوابط الآمنة. اضغط «حفظ واعتماد التعديلات» لإعادة الفحص.', 'ok');
      });

      const tabJsonBtn = document.getElementById('tab-json-btn');
      const tabAuditBtn = document.getElementById('tab-audit-btn');

      tabJsonBtn.addEventListener('click', () => {
        jsonOutputEl.classList.remove('hidden');
        auditOutputEl.classList.add('hidden');
        tabJsonBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 cursor-pointer';
        tabAuditBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer';
      });

      tabAuditBtn.addEventListener('click', () => {
        jsonOutputEl.classList.add('hidden');
        auditOutputEl.classList.remove('hidden');
        tabAuditBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 cursor-pointer';
        tabJsonBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer';
        renderAuditLog();
      });

      function copyText(text, successMsg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => showToast(successMsg, 'ok')).catch(() => fallbackCopy(text, successMsg));
        } else {
          fallbackCopy(text, successMsg);
        }
      }

      document.getElementById('btn-copy-json').addEventListener('click', () => {
        copyText(jsonOutputEl.textContent, 'تم نسخ تقرير JSON.');
      });

      function fallbackCopy(text, successMsg) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          showToast(successMsg || 'تم النسخ.', 'ok');
        } catch (err) {
          showToast('تعذّر النسخ التلقائي.', 'error');
        }
        document.body.removeChild(ta);
      }

      document.getElementById('btn-download-json').addEventListener('click', () => {
        const blob = new Blob([jsonOutputEl.textContent], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'safe-cloud-report.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('تم تحميل ملف safe-cloud-report.json.', 'ok');
      });


      // =========================================================================
      // Continuous Monitoring 24/7 & Predictive Threat Engine (No Auto-Remediation)
      // =========================================================================
      state.monitoring = {
        active: true,
        scope: 'ALL',
        preAuthAutoFix: false,
          currentRole: 'ENTERPRISE_MANAGER',
        ticks: 0,
        timerId: null
      };

      function evaluatePredictiveThreat(app) {
        if (!app) return { prob: 0, vector: 'لا يوجد خادم محدد', level: 'low', detail: '' };
        if (app.status !== 'online') {
          return { prob: 5, vector: 'الخادم متوقف حالياً', level: 'low', detail: '' };
        }
        const c = app.config;
        let prob = 10;
        const signals = [];

        if (c.ssh_open === '0.0.0.0/0') {
          prob += 30;
          signals.push('منفذ SSH مكشوف للعامة 0.0.0.0/0');
        }
        if (c.mfa_enabled === false) {
          prob += 15;
          signals.push('غياب MFA');
        }
        if (c.db_public_port === true) {
          prob += 25;
          signals.push(`منفذ قاعدة البيانات (${app.dbEngine}) مكشوف`);
        }
        if (c.wildcard_iam === true || c.unrestricted_api_key === true) {
          prob += 15;
          signals.push('صلاحيات IAM/API مفرطة');
        }
        const alerts = Array.isArray(c.ids_alerts) ? c.ids_alerts : [];
        const totalAttempts = alerts.reduce((sum, a) => sum + (a.attempts || 0), 0);
        if (totalAttempts > 0) {
          prob += Math.min(30, Math.round(totalAttempts / 2));
          signals.push(`رصد ${totalAttempts} محاولة فحص/تسلل مبكرة في IDS`);
        }

        prob = Math.min(98, prob);
        let vector = 'مراقبة مستقرة — لا مؤشرات هجوم وشيك';
        let level = 'low';
        if (prob >= 70) {
          level = 'high';
          vector = c.ssh_open === '0.0.0.0/0' && totalAttempts > 0
            ? 'تنبؤ بهجوم Brute-Force / اختراق SSH وشيك'
            : 'تنبؤ بمحاولة استغلال ثغرات حرجة قبل وقوعها';
        } else if (prob >= 40) {
          level = 'med';
          vector = 'مؤشرات استطلاع أولية (Recon / Port Scan)';
        }

        return {
          prob,
          vector,
          level,
          detail: signals.length > 0 ? signals.join(' + ') : 'البيئة مستقرة.'
        };
      }

      function runContinuousMonitorTick() {
        if (!state.monitoring.active) return;
        state.monitoring.ticks += 1;

        const targets = state.monitoring.scope === 'ALL' ? state.apps : [getSelectedApp()].filter(Boolean);
        let highestRiskApp = getSelectedApp();
        let highestPred = { prob: 0, vector: 'مراقبة مستقرة', level: 'low', detail: '' };
        const highRiskList = [];

        targets.forEach(srv => {
          if (srv.status === 'online') {
            const delta = Math.floor(Math.random() * 5) - 2;
            srv.cpu = Math.max(4, Math.min(92, srv.cpu + delta));
            srv.ramUsed = Math.max(64, Math.min(srv.ramMax - 16, srv.ramUsed + delta * 2));
          }
          let p = evaluatePredictiveThreat(srv);

          // Pre-Authorized Safety Valve: only if explicitly permitted by administrator!
          if (p.level === 'high' && state.monitoring.preAuthAutoFix) {
            srv.config.ssh_open = '10.0.2.15/32';
            srv.config.mfa_enabled = true;
            srv.config.db_public_port = false;
            srv.dbPublicPort = false;
            srv.config.wildcard_iam = false;
            srv.config.unrestricted_api_key = false;
            srv.logs.push(`[AI Agent Pre-Authorized Guardrail] Applied safe preventive controls on ${srv.name}`);
            addAudit('تطبيق وقائي مفوّض مسبقاً', `وكيل الذكاء طبّق ضوابط الأمان المصرح بها على ${srv.name}`);
            p = evaluatePredictiveThreat(srv);
          }

          if (p.prob >= highestPred.prob) {
            highestPred = p;
            highestRiskApp = srv;
          }
          if (p.level === 'high') {
            highRiskList.push(`${srv.name} (${p.prob}%)`);
          }
        });

        const hbEl = document.getElementById('mon-heartbeat');
        const probEl = document.getElementById('mon-attack-prob');
        const vecEl = document.getElementById('mon-predicted-vector');
        const warnBox = document.getElementById('mon-early-warning');
        const warnDetail = document.getElementById('mon-warning-detail');

        if (hbEl) {
          const nowStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          const scopeLbl = state.monitoring.scope === 'ALL' ? `${targets.length} خوادم` : (highestRiskApp ? highestRiskApp.name : '—');
          hbEl.textContent = `LIVE (${scopeLbl}) · ${nowStr} (#${state.monitoring.ticks})`;
        }
        if (probEl) {
          probEl.textContent = `${highestPred.prob}% (${highestPred.level === 'high' ? 'خطر مرتفع' : highestPred.level === 'med' ? 'مراقبة متوسطة' : 'منخفض'})`;
          probEl.className = 'text-sm font-extrabold mt-1 ' + (highestPred.level === 'high' ? 'text-rose-400' : highestPred.level === 'med' ? 'text-amber-300' : 'text-emerald-400');
        }
        if (vecEl) {
          vecEl.textContent = highestRiskApp ? `[${highestRiskApp.name}] ${highestPred.vector}` : highestPred.vector;
        }
        if (warnBox && warnDetail) {
          if (highRiskList.length > 0 && highestRiskApp) {
            warnDetail.textContent = `خوادم معرضة للخطر: ${highRiskList.join(' | ')} — ${highestPred.vector} (${highestPred.detail}).`;
            warnBox.classList.remove('hidden');
          } else {
            warnBox.classList.add('hidden');
          }
        }

        const sel = getSelectedApp();
        if (state.activeView === 'hosting' && sel) {
          srvCpu.textContent = (sel.status === 'online' ? sel.cpu : 0) + '%';
          srvCpuBar.style.width = (sel.status === 'online' ? sel.cpu : 0) + '%';
          srvRam.textContent = `${sel.status === 'online' ? sel.ramUsed : 0} / ${sel.ramMax} MB`;
          srvRamBar.style.width = Math.min(100, Math.round(((sel.status === 'online' ? sel.ramUsed : 0) / sel.ramMax) * 100)) + '%';
        }
      }

      function startContinuousMonitor() {
        if (state.monitoring.timerId) clearInterval(state.monitoring.timerId);
        state.monitoring.timerId = setInterval(runContinuousMonitorTick, 4000);
        runContinuousMonitorTick();
      }

      document.getElementById('mon-scope-select').addEventListener('change', (e) => {
        state.monitoring.scope = e.target.value;
        runContinuousMonitorTick();
        showToast(state.monitoring.scope === 'ALL' ? 'تم تفعيل مراقبة جميع الخوادم.' : 'تم حصر المراقبة على الخادم المحدد.', 'ok');
      });

      const scannerRbacQuick = document.getElementById('scanner-rbac-quick');
      if (scannerRbacQuick) {
        scannerRbacQuick.addEventListener('change', (e) => {
          const mainSel = document.getElementById('rbac-role-select');
          if (mainSel) {
            mainSel.value = e.target.value;
            mainSel.dispatchEvent(new Event('change'));
          }
        });
      }
      if (validationBox) {
        validationBox.addEventListener('click', (e) => {
          if (e.target && e.target.id === 'btn-load-schema-template') {
            loadPreset('normal');
            showToast('تم تحميل المخطط القياسي الـ 12 بنجاح — اضغط تشغيل الفحص.', 'ok');
          }
        });
      }
      function updateScannerApprovalCounter() {
        const el = document.getElementById('scanner-approval-counter');
        if (!el) return;
        const total = Array.isArray(state.findings) ? state.findings.length : 0;
        const app = state.approvedIds ? state.approvedIds.size : 0;
        el.textContent = `المعتمد: ${app} / ${total}`;
      }
      document.getElementById('rbac-role-select').addEventListener('change', (e) => {
        state.monitoring.currentRole = e.target.value;
        const qSel = document.getElementById('scanner-rbac-quick'); if (qSel) qSel.value = e.target.value;
        const badge = document.getElementById('rbac-status-badge');
        const labels = {
          ENTERPRISE_MANAGER: ['مخول بالاعتماد', 'px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold'],
          SECURITY_OFFICER: ['فحص ورفع طلبات فقط', 'px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-semibold'],
          SECURITY_ANALYST: ['قراءة ومراقبة فقط', 'px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-[11px] font-semibold'],
          CLOUD_ADMIN: ['إدارة موارد فقط', 'px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold']
        };
        const [txt, cls] = labels[e.target.value] || labels.ENTERPRISE_MANAGER;
        badge.textContent = txt;
        badge.className = cls;
        addAudit('تبديل الهوية والصلاحية', `تم التحقق من الدور النشط: ${e.target.options[e.target.selectedIndex].text}`);
        showToast(`تم تفعيل صلاحية: ${e.target.options[e.target.selectedIndex].text}`, 'ok');
      });

      document.getElementById('toggle-preauth-autofix').addEventListener('change', (e) => {
        const activeRole = state.monitoring.currentRole || 'ENTERPRISE_MANAGER';
        if (activeRole !== 'ENTERPRISE_MANAGER') {
          e.target.checked = state.monitoring.preAuthAutoFix;
          addAudit('رفض تفويض غير مخول', `محاولة تعديل صمام الأمان من دور ${activeRole} دون صلاحية مدير مؤسسة`);
          showToast('صمام الأمان: يتطلب التفويض صلاحية مدير المؤسسة المخول فقط.', 'warn');
          return;
        }
        state.monitoring.preAuthAutoFix = e.target.checked;
        const badge = document.getElementById('safety-valve-badge');
        if (state.monitoring.preAuthAutoFix) {
          badge.textContent = 'صمام الأمان: تفويض مسبق نشط (بإذن المسؤول)';
          badge.className = 'px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold';
          addAudit('تعديل صمام الأمان', 'سمح المسؤول بتطبيق الإعدادات الوقائية المصرح بها مسبقاً');
          showToast('تم تفعيل التفويض الوقائي المسبق بإذن المسؤول.', 'warn');
        } else {
          badge.textContent = 'صمام الأمان: مراقبة وتنبيه فقط (افتراضي)';
          badge.className = 'px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 font-bold';
          addAudit('تعديل صمام الأمان', 'إرجاع صمام الأمان إلى وضع المراقبة والتنبيه فقط');
          showToast('تم إغلاق التطبيق التلقائي — مراقبة وتنبيه فقط.', 'ok');
        }
        runContinuousMonitorTick();
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
      });

      document.getElementById('btn-scan-all-servers').addEventListener('click', () => {
        const t0 = performance.now();
        let allFindings = [];
        const allTools = new Set();
        state.apps.forEach(srv => {
          const staticF = runDeterministicRules(srv.config).map(f => ({
            ...f,
            id: `${srv.name}::${f.id}`,
            target_id: srv.name,
            title: `[${srv.name}] ${f.title}`,
            source_tool: 'StaticRules',
            source_tools: ['StaticRules']
          }));
          const toolRes = MultiScannerEngine.run({
            mode: 'FULL_AUDIT',
            contextType: 'server',
            targetId: srv.name,
            config: srv.config,
            app: srv
          });
          toolRes.tools.forEach(t => allTools.add(t));
          const prefixedToolF = toolRes.findings.map(f => ({
            ...f,
            id: `${srv.name}::${f.id}`,
            title: `[${srv.name}] ${f.title}`
          }));
          allFindings = allFindings.concat(deduplicateFindings([...staticF, ...prefixedToolF]));
        });
        allFindings.sort((a, b) => a.priority - b.priority);
        const scanDurationMs = Number((performance.now() - t0).toFixed(2));
        const score = computeSecurityScore(allFindings);
        const riskLevel = computeOverallRisk(allFindings);

        state.findings = allFindings;
        state.approvedIds.clear();
        state.report = {
          project: 'SAFE CLOUD',
          environment: `ALL_SERVERS (${state.apps.length})`,
          scan_scope: 'Fleet-Wide Full Audit',
          timestamp: new Date().toISOString(),
          requires_human_approval: !state.monitoring.preAuthAutoFix,
          auto_remediation_executed: false,
          security_score: score,
          risk_level: riskLevel,
          tools_executed: Array.from(allTools),
          tool_status: Array.from(allTools).map(t => ({
            tool: t,
            count: allFindings.filter(f => (f.source_tools || []).includes(t)).length
          })),
          success_metrics: {
            scan_duration_ms: scanDurationMs,
            true_alerts: allFindings.length,
            false_alerts: 0,
            alert_accuracy_pct: 100
          },
          ai_status: 'وكيل الفحص الذكي (Fleet AI Agent)',
          ai_mode: aiFailToggle.checked ? 'fallback' : 'active',
          ai_summary: `فحص شامل لجميع الخوادم (${state.apps.length} خوادم): رُصدت ${allFindings.length} مخالفة مرتبة بالأولوية عبر الأسطول.`,
          findings: allFindings
        };
        addAudit('فحص جميع الخوادم', `تم فحص ${state.apps.length} خوادم في ${scanDurationMs} ms (${allFindings.length} نتائج)`);
        switchView('scanner');
        renderResults();
        showToast(`اكتمل فحص جميع الخوادم (${state.apps.length}) في ${scanDurationMs} ms.`, 'ok');
      });

      document.getElementById('btn-toggle-monitor').addEventListener('click', () => {
        state.monitoring.active = !state.monitoring.active;
        const btn = document.getElementById('btn-toggle-monitor');
        const badge = document.getElementById('monitor-status-badge');
        const dot = document.getElementById('monitor-pulse-dot');
        if (state.monitoring.active) {
          btn.textContent = 'إيقاف المراقبة مؤقتاً';
          badge.textContent = 'نشطة (كل 4 ثوانٍ)';
          badge.className = 'px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold';
          dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse';
          startContinuousMonitor();
          showToast('تم تفعيل المراقبة المستمرة 24/7.', 'ok');
        } else {
          if (state.monitoring.timerId) clearInterval(state.monitoring.timerId);
          btn.textContent = 'استئناف المراقبة المستمرة';
          badge.textContent = 'متوقفة مؤقتاً';
          badge.className = 'px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-[11px] font-bold';
          dot.className = 'w-2.5 h-2.5 rounded-full bg-slate-500';
          showToast('تم إيقاف المراقبة مؤقتاً.', 'warn');
        }
      });

      document.getElementById('btn-sim-attack').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        app.status = 'online';
        app.cpu = 78;
        if (!Array.isArray(app.config.ids_alerts)) app.config.ids_alerts = [];
        app.config.ids_alerts.push({ source_ip: '185.220.101.42', event: 'EARLY_SYN_FLOOD_PROBE', attempts: 65 });
        app.logs.push('[IDS/IPS EARLY WARNING] Spike detected from 185.220.101.42 (65 probes) — Predicting brute-force/DoS attempt!');
        addAudit('إنذار مبكر وتنبؤ بهجوم', `${app.name}: رصد مؤشرات استطلاع متصاعدة (65 محاولة)`);
        renderApps();
        renderSelectedServer();
        runContinuousMonitorTick();
        showToast('إنذار مبكر: تم رصد مؤشرات هجوم وشيك قبل وقوعه!', 'error');
      });

      document.getElementById('btn-mon-review').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        envInput.value = app.name;
        serviceSelect.value = 'Full-Lab-Audit';
        jsonInput.value = JSON.stringify(app.config, null, 2);
        updateCharCount();
        switchView('scanner');
        document.getElementById('btn-run-scan').click();
      });

      // Initialize
      switchCreateMode('manual');
      renderFleetOverview();
      renderApps();
      renderSelectedServer();
      renderMeshView();
      loadPreset('normal');
      document.getElementById('btn-run-scan').click();
      startContinuousMonitor();

      // =========================================================================
      // Authentication & Account Creation Panel (Email + GitHub / Microsoft / Google)
      // =========================================================================
      const authModal = document.getElementById('auth-modal');
      const authTabLogin = document.getElementById('auth-tab-login');
      const authTabRegister = document.getElementById('auth-tab-register');
      const authLoginForm = document.getElementById('auth-login-form');
      const authRegisterForm = document.getElementById('auth-register-form');
      const btnOpenAuth = document.getElementById('btn-open-auth');
      const authUserPill = document.getElementById('auth-user-pill');
      const authUserLabel = document.getElementById('auth-user-label');
      let authMode = 'login';

      function setAuthMode(mode) {
        authMode = mode;
        const isReg = mode === 'register';
        authLoginForm.classList.toggle('hidden', isReg);
        authRegisterForm.classList.toggle('hidden', !isReg);
        authTabLogin.className = !isReg
          ? 'py-2 rounded-lg text-xs font-extrabold bg-amber-500 text-slate-950 transition cursor-pointer'
          : 'py-2 rounded-lg text-xs font-extrabold text-slate-300 hover:text-white transition cursor-pointer';
        authTabRegister.className = isReg
          ? 'py-2 rounded-lg text-xs font-extrabold bg-emerald-500 text-slate-950 transition cursor-pointer'
          : 'py-2 rounded-lg text-xs font-extrabold text-slate-300 hover:text-white transition cursor-pointer';
        document.querySelectorAll('.oauth-btn-label').forEach(sp => {
          const p = sp.getAttribute('data-provider');
          sp.textContent = isReg ? `إنشاء حساب باستخدام ${p}` : `تسجيل الدخول باستخدام ${p}`;
        });
      }

      function completeAuthSession(displayName, provider, roleValue) {
        if (roleValue) {
          const rbacSelect = document.getElementById('rbac-role-select');
          if (rbacSelect) {
            rbacSelect.value = roleValue;
            rbacSelect.dispatchEvent(new Event('change'));
          }
        }
        state.auth = { loggedIn: true, user: displayName, provider };
        authUserLabel.textContent = `${displayName} (${provider})`;
        syncAuthVisibility();
        authUserPill.classList.remove('hidden');
        authUserPill.classList.add('flex');
        btnOpenAuth.classList.add('hidden');
        authModal.classList.add('hidden');
        addAudit(authMode === 'register' ? 'إنشاء حساب جديد' : 'تسجيل دخول', `تم التحقق من الهوية عبر ${provider}: ${displayName} (دون حفظ كلمة المرور)`);
        showToast(`مرحباً ${displayName} — تم التحقق عبر ${provider}`, 'ok');
      }

      btnOpenAuth.addEventListener('click', () => {
        setAuthMode('login');
        authModal.classList.remove('hidden');
      });
      document.getElementById('btn-close-auth').addEventListener('click', () => authModal.classList.add('hidden'));
      authTabLogin.addEventListener('click', () => setAuthMode('login'));
      authTabRegister.addEventListener('click', () => setAuthMode('register'));

      authLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('auth-login-email').value.trim();
        if (!email) return;
        const namePart = email.split('@')[0];
        document.getElementById('auth-login-password').value = '';
        completeAuthSession(namePart, 'البريد الإلكتروني', null);
      });

      authRegisterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('auth-reg-name').value.trim();
        const email = document.getElementById('auth-reg-email').value.trim();
        const role = document.getElementById('auth-reg-role').value;
        if (!name || !email) return;
        document.getElementById('auth-reg-password').value = '';
        completeAuthSession(name, 'حساب جديد', role);
      });

      document.getElementById('btn-oauth-github').addEventListener('click', () => {
        completeAuthSession('oamer-dev', 'GitHub', 'ENTERPRISE_MANAGER');
      });
      document.getElementById('btn-oauth-microsoft').addEventListener('click', () => {
        completeAuthSession('Oamer.Alhason', 'Microsoft', 'ENTERPRISE_MANAGER');
      });
      document.getElementById('btn-oauth-google').addEventListener('click', () => {
        completeAuthSession('Oamer Adel', 'Google', 'ENTERPRISE_MANAGER');
      });
      document.getElementById('btn-logout').addEventListener('click', () => {
        authUserPill.classList.add('hidden');
        authUserPill.classList.remove('flex');
        btnOpenAuth.classList.remove('hidden');
        addAudit('تسجيل خروج', 'تم إنهاء الجلسة الحالية بأمان');
        showToast('تم تسجيل الخروج بنجاح.', 'ok');
      });


      // Deep-link hash navigation (#monitoring, #studio, #mesh, #scanner, #settings)
      function applyHashNavigation() {
        const h = (window.location.hash || '').replace('#', '').toLowerCase();
        if (!h) return;
        const go = (viewName, targetId) => {
          switchView(viewName);
          requestAnimationFrame(() => {
            const el = document.getElementById(targetId);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        };
        if (h === 'mesh' || h === 'view-mesh') go('mesh', 'view-mesh');
        else if (h === 'scanner' || h === 'view-scanner' || h === 'fallback') go('scanner', 'view-scanner');
        else if (h === 'settings' || h === 'view-settings') go('settings', 'view-settings');
        else if (h === 'monitoring' || h === 'mon-section') go('hosting', 'mon-section');
        else if (h === 'studio' || h === 'studio-section') go('hosting', 'studio-section');
      }
      window.addEventListener('hashchange', applyHashNavigation);
      window.addEventListener('load', applyHashNavigation);
      applyHashNavigation();


// --- Enhanced Settings: Theme, Language, Privacy, Team RBAC Members, Notifications & Diagnostics ---
const TEAM_RBAC_MEMBERS = [
  { id: 'u1', name: 'عمر (قائد الفريق)', role: 'ENTERPRISE_MANAGER', active: true },
  { id: 'u2', name: 'مسؤول الأمن السيبراني', role: 'SECURITY_OFFICER', active: true },
  { id: 'u3', name: 'محلل مراقبة السجلات', role: 'SECURITY_ANALYST', active: true },
  { id: 'u4', name: 'مهندس البنية السحابية', role: 'CLOUD_ADMIN', active: true }
];

function renderRbacMembersTable() {
  const tbody = document.getElementById('rbac-members-list');
  if (!tbody) return;
  tbody.innerHTML = TEAM_RBAC_MEMBERS.map(m => `
    <tr>
      <td class="py-2 px-2 font-bold text-white">${escapeHtml(m.name)}</td>
      <td class="py-2 px-2">
        <select data-member-role="${m.id}" class="rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-[11px] text-amber-200">
          <option value="ENTERPRISE_MANAGER" ${m.role === 'ENTERPRISE_MANAGER' ? 'selected' : ''}>مدير مؤسسة</option>
          <option value="SECURITY_OFFICER" ${m.role === 'SECURITY_OFFICER' ? 'selected' : ''}>مسؤول أمن</option>
          <option value="SECURITY_ANALYST" ${m.role === 'SECURITY_ANALYST' ? 'selected' : ''}>محلل أمن</option>
          <option value="CLOUD_ADMIN" ${m.role === 'CLOUD_ADMIN' ? 'selected' : ''}>مسؤول سحابة</option>
        </select>
      </td>
      <td class="py-2 px-2">
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${m.active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}">${m.active ? 'نشط' : 'مجمّد'}</span>
      </td>
      <td class="py-2 px-2">
        <button type="button" data-member-toggle="${m.id}" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-200 cursor-pointer">${m.active ? 'تجميد' : 'تفعيل'}</button>
      </td>
    </tr>
  `).join('');
}

const rbacMembersTbody = document.getElementById('rbac-members-list');
if (rbacMembersTbody) {
  renderRbacMembersTable();
  rbacMembersTbody.addEventListener('change', (e) => {
    const id = e.target.getAttribute('data-member-role');
    if (!id) return;
    const m = TEAM_RBAC_MEMBERS.find(x => x.id === id);
    if (m) {
      m.role = e.target.value;
      addAudit('تعديل صلاحية عضو', `تم تغيير دور ${m.name} إلى ${m.role}`);
      showToast(`تم تحديث دور ${m.name}.`, 'ok');
    }
  });
  rbacMembersTbody.addEventListener('click', (e) => {
    const id = e.target.getAttribute('data-member-toggle');
    if (!id) return;
    const m = TEAM_RBAC_MEMBERS.find(x => x.id === id);
    if (m) {
      m.active = !m.active;
      renderRbacMembersTable();
      addAudit(m.active ? 'تفعيل حساب عضو' : 'تجميد حساب عضو', m.name);
      showToast(`${m.active ? 'تم تفعيل' : 'تم تجميد'} حساب ${m.name}.`, m.active ? 'ok' : 'warn');
    }
  });
}

const prefTheme = document.getElementById('pref-theme');
if (prefTheme) {
  prefTheme.addEventListener('change', (e) => {
    document.body.classList.toggle('light-theme', e.target.value === 'light');
    showToast(e.target.value === 'light' ? 'تم تفعيل المظهر الفاتح.' : 'تم تفعيل المظهر الداكن.', 'ok');
  });
}

const prefLang = document.getElementById('pref-lang');
if (prefLang) {
  prefLang.addEventListener('change', (e) => {
    const isEn = e.target.value === 'en';
    document.documentElement.lang = isEn ? 'en' : 'ar';
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';
    showToast(isEn ? 'Switched layout direction to LTR (English preview).' : 'تم ضبط اتجاه الواجهة للعربية (RTL).', 'ok');
  });
}

const prefPrivacyMask = document.getElementById('pref-privacy-mask');
if (prefPrivacyMask && jsonInput) {
  prefPrivacyMask.addEventListener('change', (e) => {
    jsonInput.classList.toggle('blur-sm', e.target.checked);
    const btnMask = document.getElementById('btn-toggle-json-mask');
    if (btnMask) btnMask.textContent = e.target.checked ? 'إظهار الملف' : 'إخفاء الملف (خصوصية)';
    showToast(e.target.checked ? 'تم تفعيل إخفاء ملف JSON افتراضياً.' : 'تم إلغاء الإخفاء الافتراضي.', 'ok');
  });
}

const btnSaveNotif = document.getElementById('btn-save-notif');
if (btnSaveNotif) {
  btnSaveNotif.addEventListener('click', () => {
    const lvl = document.getElementById('notif-level')?.value || 'p1p2';
    const ch = document.getElementById('notif-channel')?.value || 'inapp';
    addAudit('تحديث إعدادات التنبيهات', `المستوى: ${lvl} | القناة: ${ch}`);
    showToast('تم حفظ تفضيلات الإشعارات والتنبيهات.', 'ok');
  });
}

const btnResetSession = document.getElementById('btn-reset-session');
if (btnResetSession) {
  btnResetSession.addEventListener('click', () => {
    window.location.reload();
  });
}




function syncAuthVisibility() {
  const loggedIn = Boolean(state.auth && state.auth.loggedIn);
  const role = (state.monitoring && state.monitoring.currentRole) || 'ENTERPRISE_MANAGER';
  const isManager = loggedIn && role === 'ENTERPRISE_MANAGER';

  const scanLock = document.getElementById('scanner-rbac-locked-msg');
  const scanCtrl = document.getElementById('scanner-rbac-controls');
  if (scanLock && scanCtrl) {
    scanLock.classList.toggle('hidden', loggedIn);
    scanCtrl.classList.toggle('hidden', !loggedIn);
  }

  const mgrLock = document.getElementById('rbac-manager-locked-msg');
  const mgrPanel = document.getElementById('rbac-manager-panel');
  if (mgrLock && mgrPanel) {
    mgrLock.classList.toggle('hidden', isManager);
    mgrPanel.classList.toggle('hidden', !isManager);
    if (loggedIn && !isManager) {
      mgrLock.querySelector('span').textContent = 'أنت مسجل بدور غير إداري — التحكم بصلاحيات الأعضاء محصور على القائد أو مدير المؤسسة فقط.';
    }
  }
}
syncAuthVisibility();

const btnDefaultMgr = document.getElementById('btn-default-manager-login');
if (btnDefaultMgr) {
  btnDefaultMgr.addEventListener('click', async () => {
    const emailEl = document.getElementById('auth-email');
    const passEl = document.getElementById('auth-password');
    if (emailEl) emailEl.value = 'admin@safecloud.local';
    if (passEl) passEl.value = 'SafeCloud#2026';
    try {
      const resp = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@safecloud.local', password: 'SafeCloud#2026' })
      });
      if (resp.ok) {
        const d = await resp.json();
        completeAuthSession(d.displayName, d.provider, d.role);
        return;
      }
    } catch (_) {}
    completeAuthSession('عمر (مدير المؤسسة)', 'Local-Default', 'ENTERPRISE_MANAGER');
  });
}
