// SAFE CLOUD — Multi-Host Mesh & Task Exchange Module
      function renderMeshView() {
        const nodesEl = document.getElementById('mesh-nodes-list');
        nodesEl.innerHTML = state.meshNodes.map(n => `
          <div class="p-3.5 rounded-xl bg-slate-900/90 border ${n.connected ? 'border-emerald-500/40' : 'border-slate-800'} space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-extrabold text-white">${escapeHtml(n.name)}</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold border ${n.connected ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}">
                ${n.connected ? '<svg class="w-3 h-3 inline ml-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><circle cx="12" cy="20" r="1"/></svg>متصل' : '<svg class="w-3 h-3 inline ml-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="1" y1="1" x2="23" y2="23"/></svg>غير متصل'}
              </span>
            </div>
            <p class="text-xs text-slate-400">${escapeHtml(n.role)}</p>
            <p class="mono text-[11px] text-sky-300 truncate">${escapeHtml(n.url)}</p>
            <div class="flex gap-1.5 pt-1 text-xs">
              <button type="button" data-toggle-mesh="${escapeHtml(n.id)}" class="px-2.5 py-1 rounded-lg font-bold cursor-pointer ${n.connected ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25' : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'}">
                ${n.connected ? 'فصل' : 'ربط الآن'}
              </button>
            </div>
          </div>
        `).join('');

        const opts = state.meshNodes.map(n => `<option value="${escapeHtml(n.name)}">${escapeHtml(n.name)}</option>`).join('');
        document.getElementById('task-from').innerHTML = opts;
        document.getElementById('task-to').innerHTML = opts;
        if (state.meshNodes.length > 1) {
          document.getElementById('task-to').selectedIndex = 1;
        }

        const tasksEl = document.getElementById('mesh-tasks-list');
        tasksEl.innerHTML = state.meshTasks.map(t => `
          <div class="p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-white">${escapeHtml(t.title)}</span>
              <span class="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">${escapeHtml(t.status)}</span>
            </div>
            <p class="text-[11px] text-slate-400">${escapeHtml(t.from)} ← ${escapeHtml(t.to)} · ${escapeHtml(t.time)}</p>
          </div>
        `).join('');
      }

      document.getElementById('mesh-nodes-list').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-toggle-mesh]');
        if (!btn) return;
        const node = state.meshNodes.find(n => n.id === btn.getAttribute('data-toggle-mesh'));
        if (!node) return;
        node.connected = !node.connected;
        addAudit('تغيير ربط استضافة خارجية', `${node.name}: ${node.connected ? 'متصل' : 'مفصول'}`);
        renderFleetOverview();
        renderMeshView();
        showToast(`${node.name}: ${node.connected ? 'تم الربط' : 'تم الفصل'}`, node.connected ? 'ok' : 'warn');
      });

      document.getElementById('btn-sync-all-mesh').addEventListener('click', () => {
        const activeCount = state.meshNodes.filter(n => n.connected).length;
        state.meshTasks.unshift({
          time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
          title: `مزامنة موحدة لـ ${activeCount} استضافات خارجية`,
          from: 'SAFE CLOUD Hub',
          to: 'All Connected Nodes',
          status: 'متزامن'
        });
        addAudit('مزامنة وحدة الاستضافات', `تمت مزامنة ${activeCount} منصات خارجية كوحدة واحدة`);
        renderMeshView();
        showToast('تمت مزامنة جميع الاستضافات الخارجية المتصلة.', 'ok');
      });

      document.getElementById('add-mesh-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('mesh-name').value.trim();
        const role = document.getElementById('mesh-role').value.trim() || 'استضافة وإضافة مخصصة';
        const url = document.getElementById('mesh-url').value.trim() || 'https://custom.node.lab';
        if (!name) {
          showToast('أدخل اسم المنصة أو الإضافة.', 'error');
          return;
        }
        state.meshNodes.unshift({ id: 'm-' + Date.now(), name, role, url, connected: true });
        document.getElementById('mesh-name').value = '';
        document.getElementById('mesh-role').value = '';
        document.getElementById('mesh-url').value = '';
        addAudit('إضافة استضافة/تكامل خارجي', `${name} (${url})`);
        renderFleetOverview();
        renderMeshView();
        showToast(`تم ربط ${name} بالوحدة الموحدة.`, 'ok');
      });

      document.getElementById('task-exchange-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const taskType = document.getElementById('task-type').value;
        let title = document.getElementById('task-title').value.trim();
        const from = document.getElementById('task-from').value;
        const to = document.getElementById('task-to').value;
        if (!title && taskType === 'CSPM_AUDIT') {
          title = `فحص CSPM بقراءة فقط على ${to}`;
        }
        if (!title) {
          showToast('اكتب وصف المهمة المطلوب تبادلها.', 'error');
          return;
        }
        let statusLabel = 'تم التوجيه';
        if (taskType === 'CSPM_AUDIT') {
          const app = getSelectedApp();
          const cspmRes = MultiScannerEngine.run({
            mode: 'AUTO_CONTEXT',
            contextType: 'mesh',
            targetId: to,
            config: app ? app.config : {},
            app
          });
          statusLabel = `CSPM (${cspmRes.tools.join('+')}) · ${cspmRes.findings.length} نتائج`;
          addAudit('فحص أمني سحابي (CSPM Audit)', `${to}: ${cspmRes.findings.length} ملاحظات (قراءة فقط)`);
        } else {
          addAudit('تبادل مهمة بين الاستضافات', `${title} (${from} -> ${to})`);
        }
        state.meshTasks.unshift({
          time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
          title,
          from,
          to,
          status: statusLabel
        });
        document.getElementById('task-title').value = '';
        addAudit('تبادل مهمة بين الاستضافات', `${title} (${from} -> ${to})`);
        renderMeshView();
        showToast(`تم توجيه المهمة من ${from} إلى ${to}.`, 'ok');
      });

      appsListEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-select-app]');
        if (!btn) return;
        state.selectedAppId = btn.getAttribute('data-select-app');
        renderApps();
        renderSelectedServer();
      });

      // Manual Server Creation -> Auto-Navigate to Environment Settings (.env)
      createAppForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('new-app-name').value.trim();
        if (name.length < 3) {
          showToast('أدخل اسم سيرفر من 3 أحرف على الأقل.', 'error');
          return;
        }
        const serviceType = document.getElementById('new-app-service').value;
        const runtime = document.getElementById('new-app-runtime').value;
        const region = document.getElementById('new-app-region').value;
        const dbEngine = document.getElementById('new-app-db').value;
        const serverMode = document.getElementById('new-app-mode').value;
        const partitions = Number(document.getElementById('new-app-partitions').value) || 3;
        const ramMax = Number(document.getElementById('new-app-ram').value) || 512;
        const startCmd = document.getElementById('new-app-cmd').value.trim() || 'python main.py';
        const port = Number(document.getElementById('new-app-port').value) || 8080;

        const selectedProtos = Array.from(createAppForm.querySelectorAll('input[name="proto-key"]:checked')).map(el => el.value);
        const generatedKeys = selectedProtos.map((proto, idx) => ({
          id: 'k-' + Date.now() + '-' + idx,
          label: `${proto} Integration`,
          type: proto,
          scope: 'Deploy-Sync',
          token: `${proto.toLowerCase()}_demo_` + Math.random().toString(36).slice(2, 10)
        }));

        const newApp = {
          id: 'app-' + Date.now(),
          serverId: Math.random().toString(16).slice(2, 14) + Math.random().toString(16).slice(2, 14),
          name,
          description: `${serviceType} — ${runtime} · ${serverMode} (${partitions} خوادم)`,
          serviceType,
          runtime,
          region,
          dbEngine,
          dbSsl: true,
          dbPublicPort: false,
          status: 'online',
          cpu: 14,
          ramUsed: 112,
          ramMax,
          diskUsed: '0.3 / 5 GB',
          autoRestart: true,
          backupSchedule: 'daily',
          deploySource: 'GitHub Webhook',
          externalPlatform: region,
          repo: `github.com/cyber-shadow/${name}`,
          branch: 'main',
          startCmd,
          mainFile: runtime.includes('Flutter') ? 'lib/main.dart' : 'main.py',
          domain: `https://${name}.safecloud.lab:${port}`,
          port,
          packages: runtime.includes('Python') ? ['requests>=2.32', 'python-dotenv>=1.0'] : ['core-runtime'],
          members: [{ email: 'oameradlalhason@gmail.com', role: 'Owner' }],
          files: [
            { name: 'src', type: 'folder', size: '—' },
            { name: '.env', type: 'file', size: '120 B' },
            { name: runtime.includes('Flutter') ? 'pubspec.yaml' : 'main.py', type: 'file', size: '2.1 KB' }
          ],
          addons: [],
          backups: [],
          apiKeys: generatedKeys,
          envVars: [
            { key: 'PORT', value: String(port), secret: false },
            { key: 'DEBUG', value: 'false', secret: false },
            { key: 'DB_ENGINE', value: dbEngine, secret: false }
          ],
          logs: [
            `[SAFE CLOUD] Provisioning ${name} (${serviceType} / ${runtime}) on ${region}...`,
            `[Database] Attached ${dbEngine} | RAM Limit: ${ramMax} MB`,
            `[Protocols] Initialized: ${selectedProtos.join(', ') || 'None'}`,
            `[Startup] Executing: ${startCmd} on port ${port}`
          ],
          config: {
            environment: name,
            provider: region,
            https_enabled: document.getElementById('new-https').checked,
            public_bucket: false,
            ssh_open: document.getElementById('new-ssh-open').checked ? '0.0.0.0/0' : '10.0.2.15/32',
            mfa_enabled: document.getElementById('new-mfa').checked,
            wildcard_iam: false,
            unencrypted_storage: false,
            debug_mode: false,
            db_engine: dbEngine,
            db_ssl_enabled: true,
            db_public_port: false,
            unrestricted_api_key: false,
            ids_alerts: document.getElementById('new-ids').checked ? [{ source_ip: '192.168.56.30', event: 'SUSPICIOUS_SCAN', attempts: 12 }] : []
          }
        };

        state.apps.unshift(newApp);
        state.selectedAppId = newApp.id;
        document.getElementById('new-app-name').value = '';
        addAudit('إنشاء سيرفر يدوي', `${name} (${runtime} + ${dbEngine} + ${selectedProtos.join('/')})`);
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
        switchSubTab('env');
        showToast(`تم إنشاء ${name} والانتقال إلى إعدادات البيئة (.env).`, 'ok');
      });

      document.getElementById('btn-srv-start').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        app.status = 'online';
        app.cpu = 16;
        app.ramUsed = 128;
        app.logs.push(`[Control] Server started via SAFE CLOUD (${app.startCmd})`);
        addAudit('تشغيل خادم', app.name);
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
        showToast(`تم تشغيل ${app.name}.`, 'ok');
      });

      document.getElementById('btn-srv-restart').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        app.status = 'online';
        app.cpu = 22;
        app.logs.push(`[Control] Restarting ${app.name}...`);
        app.logs.push(`[Startup] ${app.startCmd} is running on port ${app.port}`);
        addAudit('إعادة تشغيل خادم', app.name);
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
        showToast(`تمت إعادة تشغيل ${app.name}.`, 'ok');
      });

      document.getElementById('btn-srv-stop').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        app.status = 'stopped';
        app.logs.push('[Control] Server stopped by administrator.');
        addAudit('إيقاف خادم', app.name);
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
        showToast(`تم إيقاف ${app.name}.`, 'warn');
      });

      document.getElementById('btn-srv-settings').addEventListener('click', () => switchView('settings'));

      document.getElementById('btn-srv-scan').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        const modeVal = document.getElementById('srv-scan-mode').value;
        let mode = modeVal;
        let selectiveTools = [];
        if (modeVal.startsWith('SELECTIVE:')) {
          mode = 'SELECTIVE';
          selectiveTools = [modeVal.split(':')[1]];
        }
        const scanOut = MultiScannerEngine.run({
          mode,
          contextType: 'server',
          selectiveTools,
          targetId: app.name,
          config: app.config,
          app
        });
        state._lastToolTelemetry = scanOut;
        envInput.value = app.name;
        serviceSelect.value = 'Full-Lab-Audit';
        jsonInput.value = JSON.stringify(app.config, null, 2);
        updateCharCount();
        switchView('scanner');
        document.getElementById('btn-run-scan').click();
      });

      document.getElementById('console-cmd-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const app = getSelectedApp();
        const inputEl = document.getElementById('console-cmd-input');
        const cmd = inputEl.value.trim();
        if (!app || !cmd) return;

        if (cmd === 'clear') {
          app.logs = ['[Console] Cleared.'];
        } else if (cmd === 'status') {
          app.logs.push(`$ status -> ${app.status.toUpperCase()} | CPU ${app.cpu}% | RAM ${app.ramUsed}/${app.ramMax}MB`);
        } else if (cmd === 'db-status') {
          app.logs.push(`$ db-status -> Engine: ${app.dbEngine} | SSL: ${app.dbSsl} | PublicPort: ${app.dbPublicPort}`);
        } else if (cmd === 'mcp-ping') {
          app.logs.push(`$ mcp-ping -> Active keys: ${app.apiKeys.length} | VS Code / GitHub bridge ready`);
        } else if (cmd === 'check-ports') {
          app.logs.push(`$ check-ports -> App:${app.port} | SSH:${app.config.ssh_open}`);
        } else if (cmd.startsWith('scan')) {
          let mode = 'AUTO_CONTEXT';
          let selectiveTools = [];
          if (cmd.includes('--all')) mode = 'FULL_AUDIT';
          else if (cmd.includes('--tool ')) {
            mode = 'SELECTIVE';
            selectiveTools = [cmd.split('--tool ')[1].trim()];
          }
          const res = MultiScannerEngine.run({ mode, contextType: 'server', selectiveTools, targetId: app.name, config: app.config, app });
          app.logs.push(`$ ${cmd} -> Tools: [${res.tools.join(', ')}] | Findings: ${res.findings.length}`);
          res.findings.slice(0, 5).forEach(f => app.logs.push(`  [${f.source_tool}][${f.severity}] ${f.title}`));
          addAudit('فحص عبر الطرفية', `${app.name} (${mode}): ${res.findings.length} نتائج`);
        } else {
          app.logs.push(`$ ${cmd} -> Executed in sandbox (${app.region})`);
        }
        inputEl.value = '';
        renderSelectedServer();
      });

      document.getElementById('dep-archive-input').addEventListener('change', (e) => {
        const file = e.target.files[0];
        const infoEl = document.getElementById('dep-archive-info');
        if (!file) {
          infoEl.textContent = 'لم يتم اختيار ملف أرشيف بعد.';
          return;
        }
        const sizeKb = (file.size / 1024).toFixed(1);
        infoEl.textContent = `الملف المحدد: ${file.name} (${sizeKb} KB) — جاهز للنشر عند الضغط على إعادة النشر.`;
        document.getElementById('dep-source').value = 'Archive Upload';
      });

      document.getElementById('btn-save-deploy').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        app.deploySource = document.getElementById('dep-source').value;
        app.externalPlatform = document.getElementById('dep-external').value;
        app.repo = document.getElementById('dep-repo').value.trim() || app.repo;
        app.branch = document.getElementById('dep-branch').value.trim() || app.branch;
        app.startCmd = document.getElementById('dep-cmd').value.trim() || app.startCmd;
        app.domain = document.getElementById('dep-domain').value.trim() || app.domain;

        const archiveFile = document.getElementById('dep-archive-input').files[0];
        if (app.deploySource === 'Archive Upload' && archiveFile) {
          app.logs.push(`[Deploy] Unpacking archive ${archiveFile.name} & syncing to ${app.externalPlatform}...`);
        } else {
          app.logs.push(`[Deploy] Synced via ${app.deploySource} (${app.repo}@${app.branch}) -> ${app.externalPlatform}`);
        }
        const depScan = MultiScannerEngine.run({ mode: 'SELECTIVE', selectiveTools: ['Trivy', 'Checkov'], targetId: app.name, config: app.config, app });
        app.logs.push(`[Security] Post-deploy read-only scan (Trivy+Checkov): ${depScan.findings.length} findings`);
        addAudit('إعادة نشر وتكامل', `${app.name} عبر ${app.deploySource} إلى ${app.externalPlatform}`);
        renderSelectedServer();
        showToast(`تم التحديث والنشر عبر ${app.deploySource}.`, 'ok');
      });

      document.getElementById('btn-goto-settings').addEventListener('click', () => switchView('settings'));

      document.getElementById('btn-save-db').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        app.dbEngine = document.getElementById('db-engine-select').value;
        app.dbSsl = document.getElementById('db-ssl-toggle').checked;
        app.dbPublicPort = document.getElementById('db-public-toggle').checked;
        app.config.db_engine = app.dbEngine;
        app.config.db_ssl_enabled = app.dbSsl;
        app.config.db_public_port = app.dbPublicPort;
        app.logs.push(`[Database] Updated ${app.dbEngine} (SSL=${app.dbSsl}, PublicPort=${app.dbPublicPort})`);
        const dbScan = MultiScannerEngine.run({ mode: 'SELECTIVE', selectiveTools: ['Checkov', 'Steampipe'], targetId: app.name, config: app.config, app });
        app.logs.push(`[Security] DB Config Check (Checkov+Steampipe): ${dbScan.findings.length} ملاحظات`);
        addAudit('تحديث قاعدة البيانات', `${app.name}: ${app.dbEngine} (${dbScan.findings.length} تنبيهات)`);
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
        showToast('تم تحديث إعدادات قاعدة البيانات.', 'ok');
      });

      document.getElementById('btn-db-backup').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app || app.dbEngine === 'None') {
          showToast('لا توجد قاعدة بيانات مفعلة لأخذ نسخة احتياطية.', 'warn');
          return;
        }
        const snap = `backup_${app.name}_${Date.now()}.sql.gz`;
        app.logs.push(`[Backup] Snapshot created: ${snap}`);
        addAudit('نسخ احتياطي لقاعدة البيانات', `${app.dbEngine}: ${snap}`);
        renderSelectedServer();
        showToast('تم إنشاء نسخة احتياطية مشفرة بنجاح.', 'ok');
      });

      document.getElementById('add-key-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const app = getSelectedApp();
        const label = document.getElementById('key-label-input').value.trim();
        const type = document.getElementById('key-type-select').value;
        const scope = document.getElementById('key-scope-select').value;
        if (!app || !label) {
          showToast('أدخل اسم التكامل قبل توليد المفتاح.', 'error');
          return;
        }
        const prefix = `${type.toLowerCase()}_demo_`;
        const token = prefix + Math.random().toString(36).slice(2, 12);
        app.apiKeys.unshift({ id: 'k-' + Date.now(), label, type, scope, token });
        app.config.unrestricted_api_key = app.apiKeys.some(k => k.scope === 'Full-Admin');
        app.logs.push(`[Security] Generated ${type} key for "${label}" (scope: ${scope})`);
        document.getElementById('key-label-input').value = '';
        const keyScan = MultiScannerEngine.run({ mode: 'SELECTIVE', selectiveTools: ['Prowler'], targetId: app.name, config: app.config, app });
        if (scope === 'Full-Admin') {
          app.logs.push(`[Prowler WARN] Full-Admin key detected on ${app.name} (${keyScan.findings.length} findings)`);
        }
        addAudit('توليد مفتاح تكامل', `${app.name}: ${type} (${scope})`);
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
        showToast(`تم توليد مفتاح ${type} بنجاح.`, 'ok');
      });

      document.getElementById('api-keys-list').addEventListener('click', (e) => {
        const copyBtn = e.target.closest('[data-copy-key]');
        const delBtn = e.target.closest('[data-del-key]');
        const app = getSelectedApp();
        if (!app) return;

        if (copyBtn) {
          copyText(copyBtn.getAttribute('data-copy-key'), 'تم نسخ المفتاح التجريبي.');
        } else if (delBtn) {
          const id = delBtn.getAttribute('data-del-key');
          app.apiKeys = app.apiKeys.filter(k => k.id !== id);
          app.config.unrestricted_api_key = app.apiKeys.some(k => k.scope === 'Full-Admin');
          addAudit('إلغاء مفتاح تكامل', `${app.name}: حذف مفتاح`);
          renderFleetOverview();
          renderApps();
          renderSelectedServer();
          showToast('تم إلغاء المفتاح.', 'warn');
        }
      });

      document.getElementById('add-env-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const app = getSelectedApp();
        const kEl = document.getElementById('env-var-key');
        const vEl = document.getElementById('env-var-val');
        const key = kEl.value.trim().toUpperCase();
        const val = vEl.value.trim();
        if (!app || !key || !val) {
          showToast('أدخل اسم المتغير وقيمته.', 'error');
          return;
        }
        const isSecret = key.includes('TOKEN') || key.includes('KEY') || key.includes('PASS') || key.includes('SECRET');
        app.envVars.push({ key, value: val, secret: isSecret });
        if (key === 'DEBUG') app.config.debug_mode = (val.toLowerCase() === 'true');
        app.logs.push(`[Env] Set ${key}=${isSecret ? '***' : val}`);
        kEl.value = '';
        vEl.value = '';
        addAudit('تحديث .env', `${app.name}: إضافة ${key}`);
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
        showToast(`تمت إضافة ${key}.`, 'ok');
      });

      document.getElementById('env-vars-list').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-del-env]');
        if (!btn) return;
        const app = getSelectedApp();
        const idx = Number(btn.getAttribute('data-del-env'));
        const removed = app.envVars.splice(idx, 1)[0];
        if (removed && removed.key === 'DEBUG') app.config.debug_mode = false;
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
      });



