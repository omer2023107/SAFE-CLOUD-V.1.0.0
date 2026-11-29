// SAFE CLOUD — Core State, Constants, DOM Refs & Shared Helpers
// SAFE CLOUD — Core State, Hosting, IDE & Mesh Module
      const AVAILABLE_ADDONS = [
        { id: 'ffmpeg', name: 'FFmpeg', desc: 'أداة مفتوحة المصدر لمعالجة الفيديو والصوت داخل الخادم.' },
        { id: 'aria2', name: 'aria2', desc: 'أداة تحميل سريعة متعددة البروتوكولات عبر سطر الأوامر.' },
        { id: 'tesseract', name: 'Tesseract', desc: 'محرك OCR مفتوح المصدر لاستخراج النصوص من الصور.' },
        { id: 'imagemagick', name: 'ImageMagick', desc: 'حزمة تحرير ومعالجة الصور الرقمية برمجياً.' },
        { id: 'zbar', name: 'ZBar', desc: 'مكتبة قراءة الباركود ورموز QR مع دعم Python وC++.' }
      ];

      const IDE_EXTENSIONS = [
        { id: 'ext-py', name: 'Python 3.13 + FastAPI', cmd: 'pip install fastapi uvicorn' },
        { id: 'ext-flutter', name: 'Flutter 3.24 Web SDK', cmd: 'flutter pub get' },
        { id: 'ext-docker', name: 'Docker Compose Engine', cmd: 'docker compose build' },
        { id: 'ext-pg', name: 'PostgreSQL 16 Driver', cmd: 'pip install psycopg2-binary' },
        { id: 'ext-sec', name: 'SAFE CLOUD Security Linter', cmd: 'safecloud scan --strict' }
      ];

      const PRESETS = {
        normal: {
          envName: 'lab-cloud-01',
          serviceType: 'Full-Lab-Audit',
          payload: {
            environment: 'lab-cloud-01',
            provider: 'Pella.app + VirtualBox',
            https_enabled: false,
            public_bucket: true,
            ssh_open: '0.0.0.0/0',
            rdp_open: '10.0.2.0/24',
            mfa_enabled: false,
            wildcard_iam: true,
            unencrypted_storage: true,
            debug_mode: true,
            db_engine: 'PostgreSQL 16',
            db_ssl_enabled: false,
            db_public_port: true,
            unrestricted_api_key: true,
            ids_alerts: [
              { source_ip: '192.168.56.25', event: 'SSH_BRUTE_FORCE', attempts: 42 }
            ]
          }
        },
        edge: {
          envName: 'lab-secure-min',
          serviceType: 'IAM-Firewall',
          payload: {
            environment: 'lab-secure-min',
            provider: 'Workspace Cloud',
            https_enabled: true,
            public_bucket: false,
            ssh_open: '10.0.2.15/32',
            mfa_enabled: true,
            wildcard_iam: false,
            unencrypted_storage: false,
            debug_mode: false,
            db_engine: 'PostgreSQL 16',
            db_ssl_enabled: true,
            db_public_port: false,
            unrestricted_api_key: false,
            ids_alerts: []
          }
        },
        fail: {
          envName: 'ab',
          serviceType: 'IAM-Firewall',
          rawText: '{"environment": "lab-broken", "public_bucket": true, "ssh_open": '
        }
      };

      const state = {
          auth: { loggedIn: false, user: null, provider: null },
        activeView: 'hosting',
        activeSubTab: 'console',
        createMode: 'manual',
        usageChart: null,
        ide: {
          activeFile: 'main.py',
          rightTab: 'files',
          bottomTab: 'term',
          files: {
            'main.py': 'from fastapi import FastAPI\n\napp = FastAPI(title="SAFE CLOUD Server")\n\n@app.get("/health")\ndef health():\n    return {"status": "running", "guardrails": "human_approval_required"}',
            'Dockerfile': 'FROM python:3.13-slim\nWORKDIR /app\nCOPY . .\nRUN pip install -r requirements.txt\nCMD ["python", "main.py"]',
            'safecloud.yaml': 'project: SAFE CLOUD\nregion: Pella.app\nsecurity:\n  auto_remediation: false\n  mfa_required: true',
            '.env': 'PORT=8080\nDEBUG=false\nDB_ENGINE=PostgreSQL 16'
          },
          installedExt: ['ext-py', 'ext-sec'],
          aiMessages: [
            { sender: 'GEMINI (التخطيط والأتمتة والتنقيح)', text: 'مرحباً! أنا جاهز لمساعدتك في برمجة السيرفر من الصفر، إضافة وحدات، أو فحص الكود أمنياً قبل النشر.' }
          ],
          termLogs: [
            '[SAFE CLOUD Studio] Terminal ready (Isolated Sandbox)',
            '$ safecloud status -> Environment initialized.'
          ],
          problems: []
        },
        meshNodes: [
          { id: 'm-pella', name: 'Pella.app', role: 'استضافة البوتات وتطبيقات Python/Node', url: 'https://www.pella.app', connected: true },
          { id: 'm-tuors', name: 'Tuors Hosting', role: 'تشغيل الحاويات والخدمات الخلفية', url: 'https://tuors.cloud.lab', connected: true },
          { id: 'm-ws', name: 'Workspace Cloud', role: 'استضافة Flutter Web ومزامنة التقارير', url: 'https://workspace.google.com', connected: true },
          { id: 'm-discord', name: 'Discord Security Channel', role: 'إشعارات التنبيهات وتبادل الأوامر', url: 'https://discord.gg/vect8HJ2qp', connected: true },
          { id: 'm-render', name: 'Render / Railway', role: 'واجهات API وقواعد البيانات السحابية', url: 'https://render.com', connected: false }
        ],
        meshTasks: [
          { time: '14:48', title: 'مزامنة بناء Flutter Web ونشره', from: 'Workspace Cloud', to: 'Tuors Hosting', status: 'مكتمل' },
          { time: '14:49', title: 'إرسال تنبيه فحص أمني (P1)', from: 'Pella.app', to: 'Discord Security Channel', status: 'تم الإرسال' }
        ],
        apps: [
          {
            id: 'app-1',
            serverId: 'ea3f9168cfdc462db6f83d5d',
            name: 'safecloud-demo-bot',
            description: 'وحدة الظل السيبرانية — بوت مراقبة السحابة',
            serviceType: 'Bot Service',
            runtime: 'Python 3.13',
            region: 'Pella.app',
            dbEngine: 'PostgreSQL 16',
            dbSsl: false,
            dbPublicPort: true,
            status: 'online',
            cpu: 18,
            ramUsed: 142,
            ramMax: 512,
            diskUsed: '0.4 / 5 GB',
            autoRestart: true,
            backupSchedule: 'daily',
            deploySource: 'GitHub Webhook',
            externalPlatform: 'Pella.app',
            repo: 'github.com/cyber-shadow/safecloud-bot',
            branch: 'main',
            startCmd: 'python main.py',
            mainFile: 'main.py',
            domain: 'https://demo-bot.safecloud.lab:8080',
            port: 8080,
            packages: ['pyTelegramBotAPI>=4.23,<5.0', 'requests>=2.32,<3.0', 'python-dotenv>=1.0,<2.0', 'Pillow>=10.0'],
            members: [
              { email: 'oameradlalhason@gmail.com', role: 'Owner' }
            ],
            files: [
              { name: 'core', type: 'folder', size: '—' },
              { name: 'scripts', type: 'folder', size: '—' },
              { name: 'services', type: 'folder', size: '—' },
              { name: 'tests', type: 'folder', size: '—' },
              { name: '.env', type: 'file', size: '199 B' },
              { name: '.env.example', type: 'file', size: '857 B' },
              { name: 'main.py', type: 'file', size: '6.14 KB' },
              { name: 'deep_system_audit.py', type: 'file', size: '12.12 KB' },
              { name: 'DEPLOYMENT_GUIDE.md', type: 'file', size: '11.08 KB' }
            ],
            addons: ['ffmpeg'],
            backups: [
              { id: 'bk-1', name: 'auto-backup-2026-11-26.tar.gz', size: '14.2 MB', time: 'اليوم 03:00 ص' }
            ],
            apiKeys: [
              { id: 'k1', label: 'VS Code MCP Agent', type: 'MCP', scope: 'Full-Admin', token: 'mcp_srv_demo_94a1f8c2' },
              { id: 'k2', label: 'Discord Webhook Bridge', type: 'API', scope: 'Deploy-Sync', token: 'sc_api_demo_77b3e109' }
            ],
            envVars: [
              { key: 'PORT', value: '8080', secret: false },
              { key: 'DEBUG', value: 'true', secret: false },
              { key: 'DISCORD_INVITE', value: 'https://discord.gg/vect8HJ2qp', secret: false }
            ],
            logs: [
              '[SAFE CLOUD] Connected to Pella.app + Discord Bridge',
              '[Runtime] Python 3.13.1 ready. MCP Server listening for VS Code sync...',
              '[Startup] Running: python main.py on port 8080',
              '[WARN] DEBUG=true detected in .env & DB SSL disabled',
              '[IDS/IPS] 18 port scan probes blocked from 192.168.56.19'
            ],
            config: {
              environment: 'safecloud-demo-bot',
              provider: 'Pella.app',
              https_enabled: false,
              public_bucket: true,
              ssh_open: '0.0.0.0/0',
              mfa_enabled: false,
              wildcard_iam: true,
              unencrypted_storage: false,
              debug_mode: true,
              db_engine: 'PostgreSQL 16',
              db_ssl_enabled: false,
              db_public_port: true,
              unrestricted_api_key: true,
              ids_alerts: [{ source_ip: '192.168.56.19', event: 'PORT_SCAN', attempts: 18 }]
            }
          },
          {
            id: 'app-2',
            serverId: 'b72c4410e9a1482fb3109c12',
            name: 'flutter-portal-web',
            description: 'واجهة الويب المبنية بـ Flutter والمرتبطة بـ Workspace',
            serviceType: 'Flutter App',
            runtime: 'Flutter 3.24 (Dart)',
            region: 'Workspace Cloud',
            dbEngine: 'MongoDB 7',
            dbSsl: true,
            dbPublicPort: false,
            status: 'online',
            cpu: 11,
            ramUsed: 184,
            ramMax: 1024,
            diskUsed: '0.6 / 5 GB',
            autoRestart: true,
            backupSchedule: 'daily',
            deploySource: 'GitHub Webhook',
            externalPlatform: 'Tuors Hosting',
            repo: 'github.com/cyber-shadow/safecloud-flutter',
            branch: 'main',
            startCmd: 'flutter build web --release',
            mainFile: 'lib/main.dart',
            domain: 'https://flutter-ui.safecloud.lab:8443',
            port: 8443,
            packages: ['http: ^1.2.0', 'provider: ^6.1.2'],
            members: [
              { email: 'oameradlalhason@gmail.com', role: 'Owner' }
            ],
            files: [
              { name: 'lib', type: 'folder', size: '—' },
              { name: 'web', type: 'folder', size: '—' },
              { name: 'pubspec.yaml', type: 'file', size: '1.84 KB' }
            ],
            addons: [],
            backups: [],
            apiKeys: [
              { id: 'k3', label: 'Tuors Sync Token', type: 'API', scope: 'Deploy-Sync', token: 'sc_api_demo_41d2a091' }
            ],
            envVars: [
              { key: 'FLUTTER_ENV', value: 'production', secret: false },
              { key: 'DEBUG', value: 'false', secret: false }
            ],
            logs: [
              '[SAFE CLOUD] Building Flutter 3.24 Web bundle...',
              '[Federation] Synced static output with Workspace Cloud & Tuors Hosting',
              '[Health] Status 200 OK — TLS 1.3 Active'
            ],
            config: {
              environment: 'flutter-portal-web',
              provider: 'Workspace Cloud',
              https_enabled: true,
              public_bucket: false,
              ssh_open: '10.0.2.15/32',
              mfa_enabled: true,
              wildcard_iam: false,
              unencrypted_storage: false,
              debug_mode: false,
              db_engine: 'MongoDB 7',
              db_ssl_enabled: true,
              db_public_port: false,
              unrestricted_api_key: false,
              ids_alerts: []
            }
          }
        ],
        selectedAppId: 'app-1',
        report: null,
        findings: [],
        approvedIds: new Set(),
        auditLog: []
      };

      // DOM Refs
      const navHosting = document.getElementById('nav-hosting');
      const navMesh = document.getElementById('nav-mesh');
      const navScanner = document.getElementById('nav-scanner');
      const navSettings = document.getElementById('nav-settings');

      const viewHosting = document.getElementById('view-hosting');
      const viewMesh = document.getElementById('view-mesh');
      const viewScanner = document.getElementById('view-scanner');
      const viewSettings = document.getElementById('view-settings');

      const btnModeIde = document.getElementById('btn-mode-ide');
      const btnModeManual = document.getElementById('btn-mode-manual');
      const ideWorkspace = document.getElementById('ide-workspace');
      const createAppForm = document.getElementById('create-app-form');

      const appsListEl = document.getElementById('apps-list');
      const appsCountBadge = document.getElementById('apps-count-badge');

      const srvTitle = document.getElementById('srv-title');
      const srvStatusBadge = document.getElementById('srv-status-badge');
      const srvMeta = document.getElementById('srv-meta');
      const srvCpu = document.getElementById('srv-cpu');
      const srvCpuBar = document.getElementById('srv-cpu-bar');
      const srvRam = document.getElementById('srv-ram');
      const srvRamBar = document.getElementById('srv-ram-bar');
      const srvDisk = document.getElementById('srv-disk');
      const srvSecScore = document.getElementById('srv-sec-score');
      const srvSecIssues = document.getElementById('srv-sec-issues');
      const srvConsoleLog = document.getElementById('srv-console-log');

      const subTabs = {
        console: { btn: document.getElementById('subtab-console'), panel: document.getElementById('panel-console') },
        manage: { btn: document.getElementById('subtab-manage'), panel: document.getElementById('panel-manage') },
        files: { btn: document.getElementById('subtab-files'), panel: document.getElementById('panel-files') },
        addons: { btn: document.getElementById('subtab-addons'), panel: document.getElementById('panel-addons') },
        backups: { btn: document.getElementById('subtab-backups'), panel: document.getElementById('panel-backups') },
        deploy: { btn: document.getElementById('subtab-deploy'), panel: document.getElementById('panel-deploy') },
        db: { btn: document.getElementById('subtab-db'), panel: document.getElementById('panel-db') },
        apimcp: { btn: document.getElementById('subtab-apimcp'), panel: document.getElementById('panel-apimcp') },
        env: { btn: document.getElementById('subtab-env'), panel: document.getElementById('panel-env') }
      };

      const envInput = document.getElementById('env-name');
      const serviceSelect = document.getElementById('service-type');
      const jsonInput = document.getElementById('config-json');
      const charCountEl = document.getElementById('char-count');
      const aiFailToggle = document.getElementById('simulate-ai-fail');
      const validationBox = document.getElementById('validation-error');
      const findingsContainer = document.getElementById('findings-container');
      const jsonOutputEl = document.getElementById('json-output');
      const auditOutputEl = document.getElementById('audit-output');
      const auditCountEl = document.getElementById('audit-count');
      const toastEl = document.getElementById('toast');

      const kpiScoreEl = document.getElementById('kpi-score');
      const kpiRiskEl = document.getElementById('kpi-risk');
      const kpiCountEl = document.getElementById('kpi-count');
      const kpiAiEl = document.getElementById('kpi-ai-status');
      const kpiApprovedEl = document.getElementById('kpi-approved');
      const aiBadgeEl = document.getElementById('ai-mode-badge');
      const aiSummaryEl = document.getElementById('ai-summary-text');

      const settingsAppSelect = document.getElementById('settings-app-select');
      const settingsControlsEl = document.getElementById('settings-controls');
      const settingsJsonPreview = document.getElementById('settings-json-preview');

      function escapeHtml(str) {
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function showToast(message, type) {
        toastEl.textContent = message;
        toastEl.className = 'fixed bottom-4 left-4 z-50 max-w-sm px-4 py-3 rounded-xl border shadow-xl text-sm font-semibold';
        if (type === 'error') {
          toastEl.classList.add('bg-rose-950', 'border-rose-500/60', 'text-rose-200');
        } else if (type === 'warn') {
          toastEl.classList.add('bg-amber-950', 'border-amber-500/60', 'text-amber-200');
        } else {
          toastEl.classList.add('bg-emerald-950', 'border-emerald-500/60', 'text-emerald-200');
        }
        toastEl.classList.remove('hidden');
        clearTimeout(showToast._timer);
        showToast._timer = setTimeout(() => toastEl.classList.add('hidden'), 3200);
      }

      function switchView(view) {
        state.activeView = view;
        viewHosting.classList.toggle('hidden', view !== 'hosting');
        viewMesh.classList.toggle('hidden', view !== 'mesh');
        viewScanner.classList.toggle('hidden', view !== 'scanner');
        viewSettings.classList.toggle('hidden', view !== 'settings');

        const activeBtn = 'px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 transition cursor-pointer inline-flex items-center gap-1';
        const idleBtn = 'px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 transition cursor-pointer inline-flex items-center gap-1';
        navHosting.className = view === 'hosting' ? activeBtn : idleBtn;
        navMesh.className = view === 'mesh' ? activeBtn : idleBtn;
        navScanner.className = view === 'scanner' ? activeBtn : idleBtn;
        navSettings.className = view === 'settings' ? activeBtn : idleBtn;

        if (view === 'settings') renderSettingsView();
        if (view === 'mesh') renderMeshView();
        if (view === 'hosting') {
          renderFleetOverview();
          renderApps();
          renderSelectedServer();
        }
      }

      navHosting.addEventListener('click', () => switchView('hosting'));
      navMesh.addEventListener('click', () => switchView('mesh'));
      navScanner.addEventListener('click', () => switchView('scanner'));
      navSettings.addEventListener('click', () => switchView('settings'));

      // Mode Switcher: VS Code IDE vs Ready Manual Setup
      function switchCreateMode(mode) {
        state.createMode = mode;
        ideWorkspace.classList.toggle('hidden', mode !== 'ide');
        createAppForm.classList.toggle('hidden', mode !== 'manual');
        const activeBtn = 'px-3.5 py-2 rounded-xl text-xs font-extrabold bg-amber-500 text-slate-950 transition cursor-pointer';
        const idleBtn = 'px-3.5 py-2 rounded-xl text-xs font-extrabold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer';
        btnModeIde.className = mode === 'ide' ? activeBtn : idleBtn;
        btnModeManual.className = mode === 'manual' ? activeBtn : idleBtn;
        if (mode === 'ide') renderIde();
      }
      btnModeIde.addEventListener('click', () => switchCreateMode('ide'));
      btnModeManual.addEventListener('click', () => switchCreateMode('manual'));

      // VS Code IDE Logic & Collapsible Panes
      const idePaneRight = document.getElementById('ide-pane-right');
      const idePaneLeft = document.getElementById('ide-pane-left');
      const idePaneBottom = document.getElementById('ide-pane-bottom');
      const idePaneCenter = document.getElementById('ide-pane-center');

      const COL_SPAN_MAP = {
        5: 'lg:col-span-5',
        8: 'lg:col-span-8',
        9: 'lg:col-span-9',
        12: 'lg:col-span-12'
      };
      function updateIdeCenterSpan() {
        const rightOpen = !idePaneRight.classList.contains('hidden');
        const leftOpen = !idePaneLeft.classList.contains('hidden');
        const span = 12 - (rightOpen ? 3 : 0) - (leftOpen ? 4 : 0);
        idePaneCenter.className = `${COL_SPAN_MAP[span] || 'lg:col-span-5'} rounded-xl bg-slate-950 border border-slate-800 flex flex-col overflow-hidden`;
      }

      document.getElementById('toggle-pane-right').addEventListener('click', () => {
        idePaneRight.classList.toggle('hidden');
        updateIdeCenterSpan();
      });
      document.getElementById('toggle-pane-left').addEventListener('click', () => {
        idePaneLeft.classList.toggle('hidden');
        updateIdeCenterSpan();
      });
      document.getElementById('toggle-pane-bottom').addEventListener('click', () => {
        idePaneBottom.classList.toggle('hidden');
      });

      document.getElementById('ide-rtab-files').addEventListener('click', () => {
        state.ide.rightTab = 'files';
        renderIde();
      });
      document.getElementById('ide-rtab-ext').addEventListener('click', () => {
        state.ide.rightTab = 'ext';
        renderIde();
      });

      function setIdeBottomTab(tab) {
        state.ide.bottomTab = tab;
        const map = { term: 'ide-btab-term', out: 'ide-btab-out', prob: 'ide-btab-prob', sec: 'ide-btab-sec' };
        Object.keys(map).forEach(k => {
          document.getElementById(map[k]).className = k === tab
            ? 'px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-bold cursor-pointer'
            : 'px-2.5 py-1 rounded bg-slate-800 text-slate-300 font-bold cursor-pointer';
        });
        renderIdeBottom();
      }
      document.getElementById('ide-btab-term').addEventListener('click', () => setIdeBottomTab('term'));
      document.getElementById('ide-btab-out').addEventListener('click', () => setIdeBottomTab('out'));
      document.getElementById('ide-btab-prob').addEventListener('click', () => setIdeBottomTab('prob'));
      document.getElementById('ide-btab-sec').addEventListener('click', () => setIdeBottomTab('sec'));

      function renderIdeBottom() {
        const logEl = document.getElementById('ide-bottom-log');
        document.getElementById('ide-prob-count').textContent = String(state.ide.problems.length);
        if (state.ide.bottomTab === 'term') {
          logEl.textContent = state.ide.termLogs.join('\n');
        } else if (state.ide.bottomTab === 'out') {
          logEl.textContent = `[Output] Active file: ${state.ide.activeFile}\n[Output] Installed extensions: ${state.ide.installedExt.length}\n[Output] Ready to deploy.`;
        } else if (state.ide.bottomTab === 'prob') {
          logEl.textContent = state.ide.problems.length === 0 ? 'No syntax or config problems detected.' : state.ide.problems.join('\n');
        } else {
          const res = MultiScannerEngine.run({
            mode: 'AUTO_CONTEXT',
            contextType: 'ide',
            targetId: document.getElementById('ide-server-name').value.trim() || 'studio-app',
            ideFiles: state.ide.files
          });
          state.ide.problems = res.findings.map(f => `[${f.source_tool}][${f.severity}] ${f.title} (${f.evidence})`);
          document.getElementById('ide-prob-count').textContent = String(state.ide.problems.length);
          if (res.findings.length === 0) {
            logEl.textContent = '[Checkov + Trivy] OK: لا توجد مخالفات حرجة أو عالية في ملفات المشروع.';
          } else {
            logEl.textContent = res.findings.map(f => `[${f.source_tool}][${f.priorityLabel}] ${f.title} -> ${f.recommendation}`).join('\n');
          }
        }
        logEl.scrollTop = logEl.scrollHeight;
      }

      function renderIde() {
        const isFiles = state.ide.rightTab === 'files';
        document.getElementById('ide-rtab-files').className = isFiles ? 'flex-1 py-1 rounded bg-amber-500 text-slate-950 font-bold cursor-pointer' : 'flex-1 py-1 rounded bg-slate-800 text-slate-300 font-bold cursor-pointer';
        document.getElementById('ide-rtab-ext').className = !isFiles ? 'flex-1 py-1 rounded bg-amber-500 text-slate-950 font-bold cursor-pointer' : 'flex-1 py-1 rounded bg-slate-800 text-slate-300 font-bold cursor-pointer';
        document.getElementById('ide-files-tree').classList.toggle('hidden', !isFiles);
        document.getElementById('ide-ext-list').classList.toggle('hidden', isFiles);

        document.getElementById('ide-files-tree').innerHTML = Object.keys(state.ide.files).map(fname => `
          <button type="button" data-ide-file="${escapeHtml(fname)}" class="w-full text-left mono px-2.5 py-1.5 rounded-lg flex items-center justify-between cursor-pointer ${fname === state.ide.activeFile ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-300 hover:bg-slate-900'}">
            <span>📄 ${escapeHtml(fname)}</span>
          </button>
        `).join('');

        document.getElementById('ide-ext-list').innerHTML = IDE_EXTENSIONS.map(ext => {
          const inst = state.ide.installedExt.includes(ext.id);
          return `
            <div class="p-2 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
              <p class="font-bold text-white">${escapeHtml(ext.name)}</p>
              <button type="button" data-ide-ext="${escapeHtml(ext.id)}" class="w-full py-1 rounded font-bold cursor-pointer ${inst ? 'bg-emerald-500/20 text-emerald-300' : 'bg-sky-500/20 text-sky-300'}">
                ${inst ? 'مثبّت ✓' : '+ تثبيت عبر التيرمنل'}
              </button>
            </div>
          `;
        }).join('');

        document.getElementById('ide-editor-tabs').innerHTML = Object.keys(state.ide.files).map(fname => `
          <button type="button" data-ide-file="${escapeHtml(fname)}" class="mono px-2.5 py-1 rounded-t-lg cursor-pointer ${fname === state.ide.activeFile ? 'bg-slate-950 text-amber-300 border-t border-x border-slate-700 font-bold' : 'text-slate-400 hover:text-white'}">
            ${escapeHtml(fname)}
          </button>
        `).join('');

        document.getElementById('ide-code-editor').value = state.ide.files[state.ide.activeFile] || '';

        document.getElementById('ide-ai-chat').innerHTML = state.ide.aiMessages.map(m => `
          <div class="p-2 rounded-lg ${m.sender === 'أنت' ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-slate-900 border border-slate-800'}">
            <p class="font-bold text-[10px] ${m.sender === 'أنت' ? 'text-amber-300' : 'text-sky-300'}">${escapeHtml(m.sender)}</p>
            <p class="text-slate-200 mt-0.5 leading-relaxed">${escapeHtml(m.text)}</p>
          </div>
        `).join('');
        const chatEl = document.getElementById('ide-ai-chat');
        chatEl.scrollTop = chatEl.scrollHeight;

        renderIdeBottom();
      }

      document.getElementById('ide-files-tree').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-ide-file]');
        if (!btn) return;
        state.ide.files[state.ide.activeFile] = document.getElementById('ide-code-editor').value;
        state.ide.activeFile = btn.getAttribute('data-ide-file');
        renderIde();
      });

      document.getElementById('ide-editor-tabs').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-ide-file]');
        if (!btn) return;
        state.ide.files[state.ide.activeFile] = document.getElementById('ide-code-editor').value;
        state.ide.activeFile = btn.getAttribute('data-ide-file');
        renderIde();
      });

      document.getElementById('ide-code-editor').addEventListener('input', (e) => {
        state.ide.files[state.ide.activeFile] = e.target.value;
      });

      document.getElementById('ide-ext-list').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-ide-ext]');
        if (!btn) return;
        const id = btn.getAttribute('data-ide-ext');
        const ext = IDE_EXTENSIONS.find(x => x.id === id);
        if (!ext) return;
        if (!state.ide.installedExt.includes(id)) {
          state.ide.installedExt.push(id);
          state.ide.termLogs.push(`$ ${ext.cmd}`);
          state.ide.termLogs.push(`[Studio] Installed ${ext.name} successfully.`);
          showToast(`تم تثبيت ${ext.name}.`, 'ok');
        }
        renderIde();
      });

      document.getElementById('ide-ai-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('ide-ai-input');
        const msg = input.value.trim();
        if (!msg) return;
        const model = document.getElementById('ide-ai-model').value;
        const role = document.getElementById('ide-ai-role').value;
        state.ide.aiMessages.push({ sender: 'أنت', text: msg });
        state.ide.aiMessages.push({
          sender: `${model} (${role})`,
          text: `تم تحليل طلبك لملف ${state.ide.activeFile}. يمكنك تشغيل الفحص من زر «فحص الكود» أو كتابة الأوامر في التيرمنل بالأسفل.`
        });
        input.value = '';
        renderIde();
      });

      document.getElementById('ide-term-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('ide-term-input');
        const cmd = input.value.trim();
        if (!cmd) return;
        state.ide.termLogs.push(`$ ${cmd}`);
        if (cmd === 'clear') {
          state.ide.termLogs = ['[Studio] Terminal cleared.'];
        } else if (cmd === 'scan') {
          setIdeBottomTab('sec');
        } else {
          state.ide.termLogs.push(`[OK] Executed "${cmd}" inside isolated container.`);
        }
        input.value = '';
        renderIdeBottom();
      });

      document.getElementById('btn-ide-scan').addEventListener('click', () => {
        setIdeBottomTab('sec');
        showToast('تم فحص الكود النشط في الشريط السفلي.', 'ok');
      });

      document.getElementById('btn-ide-deploy').addEventListener('click', () => {
        const name = document.getElementById('ide-server-name').value.trim() || 'custom-coded-server';
        const preflight = MultiScannerEngine.run({ mode: 'AUTO_CONTEXT', contextType: 'ide', targetId: name, ideFiles: state.ide.files });
        const hasCritical = preflight.findings.some(f => f.severity === 'حرج');
        if (hasCritical) {
          state.ide.problems = preflight.findings.map(f => `[${f.source_tool}][${f.severity}] ${f.title}`);
          setIdeBottomTab('sec');
          showToast('تم إيقاف النشر: رصد Checkov/Trivy مخالفة حرجة يجب إصلاحها أولاً.', 'error');
          return;
        }
        const newApp = {
          id: 'app-' + Date.now(),
          serverId: Math.random().toString(16).slice(2, 14) + Math.random().toString(16).slice(2, 14),
          name,
          description: 'تم إنشاؤه وبرمجته من الصفر عبر SAFE CLOUD Studio',
          serviceType: 'Custom Coded Server',
          runtime: 'Python 3.13',
          region: 'Pella.app',
          dbEngine: 'PostgreSQL 16',
          dbSsl: true,
          dbPublicPort: false,
          status: 'online',
          cpu: 15,
          ramUsed: 120,
          ramMax: 1024,
          diskUsed: '0.3 / 5 GB',
          autoRestart: true,
          backupSchedule: 'daily',
          deploySource: 'VS Code Remote',
          externalPlatform: 'Pella.app',
          repo: `github.com/cyber-shadow/${name}`,
          branch: 'main',
          startCmd: 'python main.py',
          mainFile: state.ide.activeFile,
          domain: `https://${name}.safecloud.lab:8080`,
          port: 8080,
          packages: ['fastapi>=0.115', 'uvicorn'],
          members: [{ email: 'oameradlalhason@gmail.com', role: 'Owner' }],
          files: Object.keys(state.ide.files).map(fn => ({ name: fn, type: 'file', size: '1.2 KB' })),
          addons: [],
          backups: [],
          apiKeys: [{ id: 'k-' + Date.now(), label: 'VS Code MCP Agent', type: 'MCP', scope: 'Deploy-Sync', token: 'mcp_srv_demo_' + Math.random().toString(36).slice(2, 10) }],
          envVars: [{ key: 'PORT', value: '8080', secret: false }, { key: 'DEBUG', value: 'false', secret: false }],
          logs: [`[Studio] Built & deployed ${name} from ${state.ide.activeFile}`, '[Status] RUNNING on port 8080'],
          config: {
            environment: name,
            mode: serverMode,
            partitions: partitions,
            provider: 'SAFE CLOUD Studio',
            https_enabled: true,
            public_bucket: false,
            ssh_open: '10.0.2.15/32',
            mfa_enabled: true,
            wildcard_iam: false,
            unencrypted_storage: false,
            debug_mode: false,
            db_engine: 'PostgreSQL 16',
            db_ssl_enabled: true,
            db_public_port: false,
            unrestricted_api_key: false,
            ids_alerts: []
          }
        };
        state.apps.unshift(newApp);
        persistServerToLocalDb(newApp);
        state.selectedAppId = newApp.id;
        addAudit('نشر سيرفر مبرمج من الصفر', name);
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
        showToast(`تم بناء ونشر ${name} بنجاح!`, 'ok');
      });

      function switchSubTab(tab) {
        state.activeSubTab = tab;
        const activeBtn = 'px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 cursor-pointer';
        const idleBtn = 'px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer';

        Object.keys(subTabs).forEach(k => {
          subTabs[k].panel.classList.toggle('hidden', k !== tab);
          subTabs[k].btn.className = k === tab ? activeBtn : idleBtn;
        });

        if (tab === 'manage') {
          renderUsageChart(getSelectedApp());
        }
      }

      Object.keys(subTabs).forEach(k => {
        subTabs[k].btn.addEventListener('click', () => switchSubTab(k));
      });

      function updateCharCount() {
        const len = jsonInput.value.length;
        charCountEl.textContent = len + ' / 12000 حرف';
        charCountEl.className = len > 12000 ? 'text-[11px] text-rose-400 font-bold' : 'text-[11px] text-slate-400';
      }

      function addAudit(action, detail) {
        const time = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        state.auditLog.unshift({ time, action, detail });
        auditCountEl.textContent = String(state.auditLog.length);
        renderAuditLog();
      }

      function renderAuditLog() {
        if (state.auditLog.length === 0) {
          auditOutputEl.innerHTML = '<p class="text-slate-400 text-center py-4">لا توجد أحداث مسجلة بعد.</p>';
          return;
        }
        auditOutputEl.innerHTML = state.auditLog.map(item => `
          <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start justify-between gap-2">
            <div>
              <p class="font-bold text-amber-300">${escapeHtml(item.action)}</p>
              <p class="text-slate-300 mt-0.5">${escapeHtml(item.detail)}</p>
            </div>
            <span class="text-[11px] text-slate-500 shrink-0">${escapeHtml(item.time)}</span>
          </div>
        `).join('');
      }

      function highlightSteps(activeCount) {
        for (let i = 1; i <= 3; i++) {
          const el = document.getElementById('step-' + i);
          if (i <= activeCount) {
            el.className = 'p-2.5 rounded-xl border border-amber-500/50 bg-amber-500/10 flex items-center gap-2 text-amber-100';
          } else {
            el.className = 'p-2.5 rounded-xl border border-slate-700 bg-slate-900/70 flex items-center gap-2 text-slate-300';
          }
        }
      }


      // =========================================================================
      // Multi-Scanner Orchestrator & Output Normalizer (Checkov, Trivy, Prowler, ScoutSuite, Steampipe)
      // =========================================================================
      const SCANNER_TOOLS = {
        Checkov: { id: 'Checkov', category: 'IaC & Config', ramMB: 128, timeoutMs: 2500, available: true },
        Trivy: { id: 'Trivy', category: 'Packages, Containers & Archives', ramMB: 192, timeoutMs: 2500, available: true },
        Prowler: { id: 'Prowler', category: 'Cloud & IAM CSPM', ramMB: 256, timeoutMs: 3000, available: true },
        ScoutSuite: { id: 'ScoutSuite', category: 'Multi-Cloud Audit', ramMB: 256, timeoutMs: 3000, available: true },
        Steampipe: { id: 'Steampipe', category: 'SQL Posture Query', ramMB: 128, timeoutMs: 2500, available: true }
      };

      const CONTROL_MAP = {
        'RULE-NET-01': 'https_enabled',
        'RULE-IAM-02': 'mfa_enabled',
        'RULE-FW-01': 'ssh_restricted',
        'RULE-STR-01': 'private_bucket',
        'RULE-IAM-01': 'least_iam',
        'RULE-DB-02': 'db_ssl_enabled',
        'RULE-DB-01': 'db_private',
        'RULE-ENV-01': 'debug_disabled',
        'RULE-MCP-01': 'api_scope'
      };




      async function persistServerToLocalDb(srvObj) {
        if (!srvObj) return;
        try {
          await fetch('/api/servers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ server: srvObj })
          });
        } catch (_) {}
      }

      async function hydrateServersFromLocalDb() {
        try {
          const resp = await fetch('/api/servers');
          if (!resp.ok) return;
          const data = await resp.json();
          if (Array.isArray(data.servers) && data.servers.length > 0) {
            const existingIds = new Set(state.apps.map(a => a.id));
            data.servers.forEach(s => {
              if (s && s.id && !existingIds.has(s.id)) {
                state.apps.unshift(s);
              }
            });
            state.selectedAppId = state.apps[0].id;
            if (typeof renderFleetOverview === 'function') renderFleetOverview();
            if (typeof renderApps === 'function') renderApps();
            if (typeof renderSelectedServer === 'function') renderSelectedServer();
          }
        } catch (_) {}
      }
      hydrateServersFromLocalDb();
