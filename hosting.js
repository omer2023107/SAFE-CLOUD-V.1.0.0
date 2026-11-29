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

        const activeBtn = 'px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 transition cursor-pointer';
        const idleBtn = 'px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 transition cursor-pointer';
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


      function getSelectedApp() {
        return state.apps.find(a => a.id === state.selectedAppId) || state.apps[0];
      }

      function renderFleetOverview() {
        const total = state.apps.length;
        const online = state.apps.filter(a => a.status === 'online').length;
        const dbs = state.apps.filter(a => a.dbEngine && a.dbEngine !== 'None').length;
        const extConnected = state.meshNodes.filter(n => n.connected).length;
        const avgSec = total > 0
          ? Math.round(state.apps.reduce((sum, a) => sum + computeSecurityScore(runDeterministicRules(a.config)), 0) / total)
          : 0;

        document.getElementById('fleet-online').textContent = `${online} / ${total}`;
        document.getElementById('fleet-dbs').textContent = String(dbs);
        document.getElementById('fleet-ext').textContent = `${extConnected} / ${state.meshNodes.length}`;
        const avgEl = document.getElementById('fleet-avg-sec');
        avgEl.textContent = avgSec + '%';
        avgEl.className = 'text-lg font-extrabold mt-1 ' + (avgSec >= 85 ? 'text-emerald-400' : avgSec >= 60 ? 'text-amber-400' : 'text-rose-400');
      }

      function renderApps() {
        appsCountBadge.textContent = state.apps.length + ' خوادم';
        if (state.apps.length === 0) {
          appsListEl.innerHTML = '<p class="text-xs text-slate-400 text-center py-4">لا توجد خوادم حالياً.</p>';
          return;
        }
        appsListEl.innerHTML = state.apps.map(app => {
          const active = app.id === state.selectedAppId;
          const findings = runDeterministicRules(app.config);
          const score = computeSecurityScore(findings);
          const dotColor = app.status === 'online' ? 'bg-emerald-400' : 'bg-rose-400';
          const scoreColor = score >= 85 ? 'text-emerald-400' : score >= 60 ? 'text-amber-400' : 'text-rose-400';

          return `
            <button type="button" data-select-app="${escapeHtml(app.id)}" class="w-full text-right p-3 rounded-xl border transition cursor-pointer ${active ? 'bg-amber-500/10 border-amber-400/60' : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'}">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full ${dotColor} shrink-0"></span>
                  <span class="text-sm font-extrabold text-white">${escapeHtml(app.name)}</span>
                </div>
                <span class="text-xs font-bold ${scoreColor}">${score}% أمان</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-1">${escapeHtml(app.serviceType)} · ${escapeHtml(app.runtime)} · ${escapeHtml(app.region)}</p>
            </button>
          `;
        }).join('');
      }

      function renderUsageChart(app) {
        if (!app || typeof Chart === 'undefined') return;
        const canvas = document.getElementById('usage-chart');
        if (!canvas) return;
        const ramPct = Math.min(100, Math.round((app.ramUsed / app.ramMax) * 100));
        const cpuBase = app.status === 'online' ? app.cpu : 0;
        const labels = ['-5m', '-4m', '-3m', '-2m', '-1m', 'الآن'];
        const cpuSeries = [Math.max(1, cpuBase - 4), Math.max(1, cpuBase - 2), cpuBase + 1, Math.max(1, cpuBase - 1), cpuBase + 2, cpuBase];
        const ramSeries = [Math.max(5, ramPct - 3), Math.max(5, ramPct - 2), ramPct - 1, ramPct, ramPct + 1, ramPct];

        if (state.usageChart) {
          state.usageChart.destroy();
        }
        state.usageChart = new Chart(canvas.getContext('2d'), {
          type: 'line',
          data: {
            labels,
            datasets: [
              { label: 'CPU %', data: cpuSeries, borderColor: '#f43f5e', backgroundColor: 'rgba(244,63,94,0.1)', tension: 0.35, borderWidth: 2 },
              { label: 'RAM %', data: ramSeries, borderColor: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.1)', tension: 0.35, borderWidth: 2 }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11 } } } },
            scales: {
              y: { min: 0, max: 100, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51,65,85,0.4)' } },
              x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51,65,85,0.2)' } }
            }
          }
        });
      }

      function renderSelectedServer() {
        const app = getSelectedApp();
        if (!app) return;

        const findings = runDeterministicRules(app.config);
        const score = computeSecurityScore(findings);

        srvTitle.textContent = app.name;
        srvMeta.textContent = `${app.serviceType} · ${app.runtime} · ${app.region} · DB: ${app.dbEngine}`;

        if (app.status === 'online') {
          srvStatusBadge.textContent = 'RUNNING';
          srvStatusBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold border bg-emerald-500/15 text-emerald-300 border-emerald-500/40';
        } else {
          srvStatusBadge.textContent = 'STOPPED';
          srvStatusBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold border bg-rose-500/15 text-rose-300 border-rose-500/40';
        }

        const cpu = app.status === 'online' ? app.cpu : 0;
        const ram = app.status === 'online' ? app.ramUsed : 0;
        srvCpu.textContent = cpu + '%';
        srvCpuBar.style.width = cpu + '%';
        srvRam.textContent = `${ram} / ${app.ramMax} MB`;
        srvRamBar.style.width = Math.min(100, Math.round((ram / app.ramMax) * 100)) + '%';
        srvDisk.textContent = app.diskUsed;

        srvSecScore.textContent = score + '%';
        srvSecScore.className = 'text-sm font-extrabold mt-1 ' + (score >= 85 ? 'text-emerald-400' : score >= 60 ? 'text-amber-400' : 'text-rose-400');
        srvSecIssues.textContent = findings.length + ' نقاط ضعف';

        srvConsoleLog.textContent = app.logs.join('\n');
        srvConsoleLog.scrollTop = srvConsoleLog.scrollHeight;

        document.getElementById('srv-packages-list').innerHTML = app.packages.map((p, idx) => `
          <span class="mono inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
            ${escapeHtml(p)}
            <button type="button" data-del-pkg="${idx}" class="text-rose-400 hover:text-rose-300 font-bold cursor-pointer">×</button>
          </span>
        `).join('');

        document.getElementById('srv-members-list').innerHTML = app.members.map((m, idx) => `
          <div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
            <span class="mono text-slate-200">${escapeHtml(m.email)}</span>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">${escapeHtml(m.role)}</span>
              ${idx > 0 ? `<button type="button" data-del-member="${idx}" class="text-rose-400 hover:text-rose-300 font-bold cursor-pointer">إزالة</button>` : ''}
            </div>
          </div>
        `).join('');

        if (state.activeSubTab === 'manage') renderUsageChart(app);

        document.getElementById('srv-files-list').innerHTML = app.files.map((f, idx) => `
          <div class="px-3 py-2 flex items-center justify-between gap-2 hover:bg-slate-900/70">
            <div class="flex items-center gap-2">
              <span class="text-sm">${f.type === 'folder' ? '📁' : '📄'}</span>
              <span class="mono text-slate-200">${escapeHtml(f.name)}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-[11px] text-slate-500">${escapeHtml(f.size)}</span>
              ${f.type !== 'folder' ? `<button type="button" data-dl-file="${idx}" class="text-sky-400 hover:text-sky-300 text-[11px] font-bold cursor-pointer">⬇ تنزيل</button>` : ''}
              <button type="button" data-del-file="${idx}" class="text-rose-400 hover:text-rose-300 text-[11px] font-bold cursor-pointer">حذف</button>
            </div>
          </div>
        `).join('');

        document.getElementById('srv-addons-grid').innerHTML = AVAILABLE_ADDONS.map(addon => {
          const installed = app.addons.includes(addon.id);
          return `
            <div class="p-3.5 rounded-xl bg-slate-900/90 border ${installed ? 'border-emerald-500/50' : 'border-slate-800'} flex flex-col justify-between gap-3">
              <div>
                <p class="text-sm font-extrabold text-white">${escapeHtml(addon.name)}</p>
                <p class="text-[11px] text-slate-400 mt-1">${escapeHtml(addon.desc)}</p>
              </div>
              <button type="button" data-toggle-addon="${escapeHtml(addon.id)}" class="w-full py-1.5 rounded-lg font-extrabold text-xs cursor-pointer ${installed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-white hover:bg-slate-200 text-slate-950'}">
                ${installed ? 'مثبّت ✓ (إزالة)' : '+ Add'}
              </button>
            </div>
          `;
        }).join('');

        const backupsEl = document.getElementById('srv-backups-list');
        if (app.backups.length === 0) {
          backupsEl.innerHTML = '<p class="text-slate-400 text-center py-4">لا توجد نسخ احتياطية لهذا الخادم بعد.</p>';
        } else {
          backupsEl.innerHTML = app.backups.map((b, idx) => `
            <div class="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="mono font-bold text-white">${escapeHtml(b.name)}</p>
                <p class="text-[11px] text-slate-400">${escapeHtml(b.size)} · ${escapeHtml(b.time)}</p>
              </div>
              <div class="flex gap-1.5">
                <button type="button" data-restore-backup="${idx}" class="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 font-bold cursor-pointer">استعادة</button>
                <button type="button" data-del-backup="${idx}" class="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 font-bold cursor-pointer">حذف</button>
              </div>
            </div>
          `).join('');
        }

        document.getElementById('dep-source').value = app.deploySource;
        document.getElementById('dep-external').value = app.externalPlatform;
        document.getElementById('dep-repo').value = app.repo;
        document.getElementById('dep-branch').value = app.branch;
        document.getElementById('dep-cmd').value = app.startCmd;
        document.getElementById('dep-domain').value = app.domain;

        document.getElementById('srv-id-field').value = app.serverId;
        document.getElementById('srv-edit-name').value = app.name;
        document.getElementById('srv-edit-mainfile').value = app.mainFile;
        document.getElementById('srv-edit-desc').value = app.description || '';

        renderDbPanel(app);
        renderApiKeysPanel(app);
        renderEnvVars(app);
      }

      function renderDbPanel(app) {
        document.getElementById('db-engine-select').value = app.dbEngine;
        document.getElementById('db-ssl-toggle').checked = app.dbSsl;
        document.getElementById('db-public-toggle').checked = app.dbPublicPort;

        const statusEl = document.getElementById('db-status-text');
        const uriEl = document.getElementById('db-uri-text');
        if (app.dbEngine === 'None') {
          statusEl.textContent = 'غير مفعّلة';
          statusEl.className = 'text-slate-400 mt-0.5';
          uriEl.textContent = 'لا توجد قاعدة بيانات مرتبطة بهذه الخدمة.';
        } else {
          statusEl.textContent = `متصلة (${app.dbEngine})`;
          statusEl.className = 'text-emerald-400 mt-0.5';
          const scheme = app.dbEngine.toLowerCase().split(' ')[0];
          const host = app.dbPublicPort ? '0.0.0.0:5432' : 'internal-db.lab:5432';
          uriEl.textContent = `${scheme}://safecloud_user:••••••••@${host}/${app.name}_db?ssl=${app.dbSsl}`;
        }
      }

      function renderApiKeysPanel(app) {
        const listEl = document.getElementById('api-keys-list');
        if (app.apiKeys.length === 0) {
          listEl.innerHTML = '<p class="text-slate-400 text-center py-4">لا توجد مفاتيح API أو MCP حالياً.</p>';
          return;
        }
        listEl.innerHTML = app.apiKeys.map(k => {
          const isWarn = k.scope === 'Full-Admin';
          return `
            <div class="p-3 rounded-xl bg-slate-900 border ${isWarn ? 'border-amber-500/40' : 'border-slate-800'} flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 font-bold text-[11px]">${escapeHtml(k.type)}</span>
                  <span class="font-bold text-white">${escapeHtml(k.label)}</span>
                  <span class="px-2 py-0.5 rounded-md text-[11px] font-bold ${isWarn ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}">${escapeHtml(k.scope)}</span>
                </div>
                <p class="mono text-[11px] text-slate-400 mt-1">${escapeHtml(k.token.slice(0, 14))}••••••••</p>
              </div>
              <div class="flex gap-1.5">
                <button type="button" data-copy-key="${escapeHtml(k.token)}" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer">نسخ</button>
                <button type="button" data-del-key="${escapeHtml(k.id)}" class="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-bold cursor-pointer">إلغاء</button>
              </div>
            </div>
          `;
        }).join('');
      }

      function renderEnvVars(app) {
        const listEl = document.getElementById('env-vars-list');
        if (app.envVars.length === 0) {
          listEl.innerHTML = '<p class="text-slate-400 text-center py-4">لا توجد متغيرات بيئة مضافة.</p>';
          return;
        }
        listEl.innerHTML = app.envVars.map((v, idx) => `
          <div class="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
            <div class="mono text-xs flex flex-wrap items-center gap-2">
              <span class="text-amber-300 font-bold">${escapeHtml(v.key)}</span>
              <span class="text-slate-500">=</span>
              <span class="text-slate-200">${v.secret ? '••••••••••••' : escapeHtml(v.value)}</span>
            </div>
            <button type="button" data-del-env="${idx}" class="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-[11px] font-bold cursor-pointer">حذف</button>
          </div>
        `).join('');
      }

      // Manage Panel Events
      document.getElementById('add-pkg-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const app = getSelectedApp();
        const input = document.getElementById('pkg-name-input');
        const pkg = input.value.trim();
        if (!app || !pkg) return;
        app.packages.push(pkg);
        const trivyRes = MultiScannerEngine.run({ mode: 'SELECTIVE', selectiveTools: ['Trivy'], targetId: app.name, config: app.config, app });
        app.logs.push(`[Packages] Installed ${pkg} | [Trivy Scan] ${trivyRes.findings.length} ملاحظات`);
        input.value = '';
        renderSelectedServer();
        showToast(`تمت إضافة الحزمة ${pkg}.`, 'ok');
      });

      document.getElementById('srv-packages-list').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-del-pkg]');
        if (!btn) return;
        const app = getSelectedApp();
        app.packages.splice(Number(btn.getAttribute('data-del-pkg')), 1);
        renderSelectedServer();
      });

      document.getElementById('add-member-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const app = getSelectedApp();
        const input = document.getElementById('member-email-input');
        const email = input.value.trim();
        if (!app || !email) return;
        app.members.push({ email, role: 'Maintainer' });
        input.value = '';
        addAudit('إضافة عضو للخادم', `${app.name}: ${email}`);
        renderSelectedServer();
        showToast(`تمت إضافة ${email}.`, 'ok');
      });

      document.getElementById('srv-members-list').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-del-member]');
        if (!btn) return;
        const app = getSelectedApp();
        app.members.splice(Number(btn.getAttribute('data-del-member')), 1);
        renderSelectedServer();
      });

      document.getElementById('add-file-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const app = getSelectedApp();
        const input = document.getElementById('new-file-name');
        const name = input.value.trim();
        if (!app || !name) return;
        app.files.push({ name, type: 'file', size: '0.5 KB' });
        input.value = '';
        renderSelectedServer();
        showToast(`تم إنشاء الملف ${name}.`, 'ok');
      });

      document.getElementById('btn-add-folder').addEventListener('click', () => {
        const app = getSelectedApp();
        const input = document.getElementById('new-file-name');
        const name = input.value.trim() || 'new_folder';
        if (!app) return;
        app.files.unshift({ name, type: 'folder', size: '—' });
        input.value = '';
        renderSelectedServer();
        showToast(`تم إنشاء المجلد ${name}.`, 'ok');
      });

      function triggerDownload(filename, content, mimeType) {
        const blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }

      
      document.getElementById('srv-upload-pkg').addEventListener('change', (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const app = getSelectedApp();
        files.forEach(f => {
          if (!app.packages.includes(f.name)) app.packages.push(f.name);
          const sizeStr = f.size >= 1048576 ? (f.size / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB';
          app.files.unshift({ name: f.name, type: 'package', size: sizeStr, content: '' });
          app.logs.push(`[Packages] Uploaded package ${f.name} (${sizeStr})`);
        });
        addAudit('رفع حزم إلى المنصة', `تم رفع ${files.length} حزمة إلى ${app.name}`);
        showToast(`تم رفع ${files.length} حزمة إلى ${app.name}.`, 'ok');
        e.target.value = '';
        renderSelectedServer();
      });

      document.getElementById('btn-download-pkgs').addEventListener('click', () => {
        const app = getSelectedApp();
        const pkgManifest = {
          server: app.name,
          runtime: app.runtime,
          packages: app.packages,
          addons: app.addons,
          exported_at: new Date().toISOString()
        };
        triggerDownload(`${app.name}-packages.json`, JSON.stringify(pkgManifest, null, 2), 'application/json');
        addAudit('تنزيل الحزم من المنصة', `تم تنزيل قائمة حزم ${app.name}-packages.json`);
        showToast(`تم تنزيل حزم ${app.name}.`, 'ok');
      });

      document.getElementById('srv-upload-files').addEventListener('change', (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const app = getSelectedApp();
        files.forEach(file => {
          const sizeStr = file.size >= 1048576 ? (file.size / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(file.size / 1024)) + ' KB';
          const isPkg = /\.(zip|tar|gz|rar|7z|whl|tgz)$/i.test(file.name);
          const entry = { name: file.name, type: isPkg ? 'package' : 'file', size: sizeStr, content: '' };
          if (file.size <= 256000 && !isPkg) {
            const reader = new FileReader();
            reader.onload = () => { entry.content = String(reader.result || ''); };
            reader.readAsText(file);
          }
          app.files.unshift(entry);
          if (isPkg && !app.packages.includes(file.name)) {
            app.packages.push(file.name);
          }
          app.logs.push(`[Files] Uploaded ${file.name} (${sizeStr}) to ${app.name}`);
        });
        addAudit('رفع ملفات/حزم إلى المنصة', `تم رفع ${files.length} ملف/حزمة إلى الخادم ${app.name}`);
        showToast(`تم رفع ${files.length} ملف/حزمة إلى ${app.name} بنجاح.`, 'ok');
        e.target.value = '';
        renderSelectedServer();
      });

      
      document.getElementById('btn-dev-pull').addEventListener('click', () => {
        const app = getSelectedApp();
        const provider = document.getElementById('dev-env-provider').value;
        const uri = document.getElementById('dev-env-uri').value.trim() || 'workspace/default';
        const pulledFiles = [
          { name: 'safecloud-sync.json', type: 'file', size: '2 KB', content: JSON.stringify({ provider, source: uri, server: app.name, synced_at: new Date().toISOString() }, null, 2) },
          { name: 'dev-bundle.tar.gz', type: 'package', size: '148 KB', content: '' }
        ];
        pulledFiles.forEach(pf => {
          if (!app.files.some(f => f.name === pf.name)) app.files.unshift(pf);
        });
        if (!app.packages.includes('safecloud-agent-sync')) app.packages.push('safecloud-agent-sync');
        app.logs.push(`[DevSync] Pulled workspace & packages from ${provider} (${uri})`);
        addAudit('استرداد من بيئة التطوير', `تم ربط واسترداد الملفات والحزم من ${provider} (${uri}) إلى ${app.name}`);
        showToast(`تم الاسترداد من ${provider} إلى ${app.name} بنجاح.`, 'ok');
        renderSelectedServer();
      });

      document.getElementById('btn-dev-export-cfg').addEventListener('click', () => {
        const app = getSelectedApp();
        const provider = document.getElementById('dev-env-provider').value;
        const uri = document.getElementById('dev-env-uri').value.trim() || 'workspace/default';
        const cfg = {
          platform: 'SAFE CLOUD',
          provider,
          source_uri: uri,
          server_id: app.id,
          server_name: app.name,
          mode: app.config.mode || 'Online',
          partitions: app.config.partitions || 3,
          tunnel_protocol: 'mTLS-Outbound',
          safety_valve: !state.monitoring.preAuthAutoFix
        };
        triggerDownload('safecloud-dev-link.json', JSON.stringify(cfg, null, 2), 'application/json');
        addAudit('تصدير ربط بيئة التطوير', `تم تصدير ملف الربط safecloud-dev-link.json لبيئة ${provider}`);
        showToast(`تم تنزيل ملف الربط لبيئة ${provider}.`, 'ok');
      });

      document.getElementById('btn-export-srv-bundle').addEventListener('click', () => {
        const app = getSelectedApp();
        const safeBundle = {
          server: app.name,
          runtime: app.runtime,
          database: app.db,
          packages: app.packages,
          addons: app.addons,
          files: app.files.map(f => ({ name: f.name, type: f.type, size: f.size })),
          config: app.config,
          exported_at: new Date().toISOString()
        };
        triggerDownload(`${app.name}-bundle.json`, JSON.stringify(safeBundle, null, 2), 'application/json');
        addAudit('تصدير حزمة من المنصة', `تم تنزيل حزمة ${app.name}-bundle.json دون أسرار`);
        showToast(`تم تنزيل حزمة ${app.name} إلى جهازك.`, 'ok');
      });

      document.getElementById('srv-files-list').addEventListener('click', (e) => {
        const dlBtn = e.target.closest('[data-dl-file]');
        if (dlBtn) {
          const app = getSelectedApp();
          const f = app.files[Number(dlBtn.getAttribute('data-dl-file'))];
          if (!f) return;
          const body = f.content || `// SAFE CLOUD Export: ${f.name}\n// Server: ${app.name}\n` + JSON.stringify(app.config, null, 2);
          triggerDownload(f.name, body, 'text/plain;charset=utf-8');
          addAudit('تنزيل ملف من المنصة', `تم تنزيل ${f.name} من الخادم ${app.name}`);
          showToast(`تم تنزيل ${f.name} بنجاح.`, 'ok');
          return;
        }
        const btn = e.target.closest('[data-del-file]');
        if (!btn) return;
        const app = getSelectedApp();
        app.files.splice(Number(btn.getAttribute('data-del-file')), 1);
        renderSelectedServer();
      });

      document.getElementById('srv-addons-grid').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-toggle-addon]');
        if (!btn) return;
        const app = getSelectedApp();
        const id = btn.getAttribute('data-toggle-addon');
        const idx = app.addons.indexOf(id);
        if (idx >= 0) {
          app.addons.splice(idx, 1);
          app.logs.push(`[Addons] Removed ${id}`);
          showToast(`تمت إزالة ${id}.`, 'warn');
        } else {
          app.addons.push(id);
          const trivyAddon = MultiScannerEngine.run({ mode: 'SELECTIVE', selectiveTools: ['Trivy'], targetId: app.name, config: app.config, app });
          app.logs.push(`[Addons] Installed ${id} | [Trivy] ${trivyAddon.findings.length} تنبيهات`);
          showToast(`تم تثبيت ${id} بنجاح.`, 'ok');
        }
        renderSelectedServer();
      });

      document.getElementById('btn-create-srv-backup').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        const bkName = `snapshot-${app.name}-${Date.now().toString().slice(-4)}.tar.gz`;
        app.backups.unshift({ id: 'bk-' + Date.now(), name: bkName, size: '15.8 MB', time: 'الآن' });
        app.logs.push(`[Backups] Created ${bkName}`);
        addAudit('نسخة احتياطية للخادم', `${app.name}: ${bkName}`);
        renderSelectedServer();
        showToast('تم إنشاء النسخة الاحتياطية.', 'ok');
      });

      document.getElementById('srv-backups-list').addEventListener('click', (e) => {
        const resBtn = e.target.closest('[data-restore-backup]');
        const delBtn = e.target.closest('[data-del-backup]');
        const app = getSelectedApp();
        if (!app) return;
        if (resBtn) {
          const bk = app.backups[Number(resBtn.getAttribute('data-restore-backup'))];
          app.logs.push(`[Backups] Restored ${bk.name}`);
          renderSelectedServer();
          showToast(`تمت استعادة ${bk.name}.`, 'ok');
        } else if (delBtn) {
          app.backups.splice(Number(delBtn.getAttribute('data-del-backup')), 1);
          renderSelectedServer();
        }
      });

      document.getElementById('btn-copy-console').addEventListener('click', () => {
        copyText(srvConsoleLog.textContent, 'تم نسخ سجل الطرفية.');
      });

      document.getElementById('btn-copy-srvid').addEventListener('click', () => {
        copyText(document.getElementById('srv-id-field').value, 'تم نسخ Server ID.');
      });

      document.getElementById('btn-save-srv-meta').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        app.name = document.getElementById('srv-edit-name').value.trim() || app.name;
        app.mainFile = document.getElementById('srv-edit-mainfile').value.trim() || app.mainFile;
        app.description = document.getElementById('srv-edit-desc').value.trim();
        addAudit('تحديث بيانات الخادم', `${app.name} (${app.mainFile})`);
        renderApps();
        renderSelectedServer();
        showToast('تم حفظ إعدادات الخادم.', 'ok');
      });

      const deleteModal = document.getElementById('delete-modal');
      document.getElementById('btn-delete-srv').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        document.getElementById('delete-modal-text').textContent = `هل تريد حذف الخادم "${app.name}" من بيئة الاختبار؟`;
        deleteModal.classList.remove('hidden');
      });
      document.getElementById('btn-cancel-delete').addEventListener('click', () => deleteModal.classList.add('hidden'));
      document.getElementById('btn-confirm-delete').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        state.apps = state.apps.filter(a => a.id !== app.id);
        state.selectedAppId = state.apps[0] ? state.apps[0].id : null;
        deleteModal.classList.add('hidden');
        addAudit('حذف خادم', app.name);
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
        showToast(`تم حذف ${app.name}.`, 'warn');
      });

      // External Hosting Mesh View
      function renderMeshView() {
        const nodesEl = document.getElementById('mesh-nodes-list');
        nodesEl.innerHTML = state.meshNodes.map(n => `
          <div class="p-3.5 rounded-xl bg-slate-900/90 border ${n.connected ? 'border-emerald-500/40' : 'border-slate-800'} space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-extrabold text-white">${escapeHtml(n.name)}</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold border ${n.connected ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}">
                ${n.connected ? 'متصل' : 'غير متصل'}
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

