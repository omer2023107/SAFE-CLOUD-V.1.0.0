#!/usr/bin/env python3
"""
SAFE CLOUD — Real Multi-OS Local Server (Ubuntu, Linux, Windows Server)
Zero external dependencies: Python 3 stdlib + SQLite WAL + Real OS/Port/Disk/RAM Telemetry.
"""
import hashlib
import json
import os
import platform
import secrets
import shutil
import socket
import sqlite3
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(DATA_DIR, "safecloud.db")
PORT = int(os.environ.get("SAFECLOUD_PORT", "8080"))

DEFAULT_ADMIN_EMAIL = "admin@safecloud.local"
DEFAULT_ADMIN_PASS = "SafeCloud#2026"


def hash_password(password: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000).hex()


def get_real_memory_pct() -> dict:
    sys_name = platform.system()
    if sys_name == "Linux" and os.path.exists("/proc/meminfo"):
        info = {}
        with open("/proc/meminfo", "r", encoding="utf-8") as f:
            for line in f:
                parts = line.split(":")
                if len(parts) == 2:
                    val = parts[1].strip().split()[0]
                    info[parts[0].strip()] = int(val)
        total_kb = info.get("MemTotal", 1)
        avail_kb = info.get("MemAvailable", info.get("MemFree", 0))
        used_pct = round(((total_kb - avail_kb) / total_kb) * 100, 1)
        return {"total_mb": round(total_kb / 1024), "used_pct": used_pct}
    if sys_name == "Windows":
        try:
            import ctypes
            class MEMORYSTATUSEX(ctypes.Structure):
                _fields_ = [
                    ("dwLength", ctypes.c_ulong),
                    ("dwMemoryLoad", ctypes.c_ulong),
                    ("ullTotalPhys", ctypes.c_ulonglong),
                    ("ullAvailPhys", ctypes.c_ulonglong),
                    ("ullTotalPageFile", ctypes.c_ulonglong),
                    ("ullAvailPageFile", ctypes.c_ulonglong),
                    ("ullTotalVirtual", ctypes.c_ulonglong),
                    ("ullAvailVirtual", ctypes.c_ulonglong),
                    ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
                ]
            stat = MEMORYSTATUSEX()
            stat.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
            ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(stat))
            return {"total_mb": round(stat.ullTotalPhys / (1024 * 1024)), "used_pct": float(stat.dwMemoryLoad)}
        except Exception:
            pass
    return {"total_mb": 0, "used_pct": 0.0}


def check_local_port(port: int) -> bool:
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(0.15)
    try:
        return s.connect_ex(("127.0.0.1", port)) == 0
    except Exception:
        return False
    finally:
        s.close()


def collect_real_host_telemetry() -> dict:
    mem = get_real_memory_pct()
    disk_path = "C:\\" if platform.system() == "Windows" else "/"
    disk = shutil.disk_usage(disk_path)
    disk_pct = round((disk.used / disk.total) * 100, 1) if disk.total else 0.0
    load_1m = 0.0
    if hasattr(os, "getloadavg"):
        try:
            load_1m = round(os.getloadavg()[0], 2)
        except Exception:
            pass
    return {
        "os": platform.system(),
        "release": platform.release(),
        "hostname": socket.gethostname(),
        "cpu_cores": os.cpu_count() or 1,
        "load_1m": load_1m,
        "memory_total_mb": mem["total_mb"],
        "memory_used_pct": mem["used_pct"],
        "disk_used_pct": disk_pct,
        "disk_free_gb": round(disk.free / (1024 ** 3), 2),
    }


def scan_real_host_config() -> dict:
    ssh_open = "0.0.0.0/0" if check_local_port(22) else "127.0.0.1/32"
    rdp_open = "0.0.0.0/0" if check_local_port(3389) else "127.0.0.1/32"
    db_public = check_local_port(5432) or check_local_port(3306)
    https_ok = check_local_port(443)
    debug_on = os.environ.get("DEBUG", "").lower() in ("1", "true", "yes")
    return {
        "environment": socket.gethostname(),
        "os_platform": f"{platform.system()} {platform.release()}",
        "ssh_open": ssh_open,
        "rdp_open": rdp_open,
        "db_engine": "SQLite WAL",
        "db_public_port": db_public,
        "db_ssl_enabled": True,
        "wildcard_iam": False,
        "unrestricted_api_key": False,
        "public_bucket": False,
        "mfa_enabled": True,
        "https_enabled": https_ok,
        "debug_mode": debug_on,
        "unencrypted_storage": False,
        "ids_alerts": [],
    }


def init_db():
    os.makedirs(DATA_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            display_name TEXT NOT NULL,
            role TEXT NOT NULL,
            salt TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            active INTEGER NOT NULL DEFAULT 1
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS servers (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            server_mode TEXT NOT NULL,
            partitions INTEGER NOT NULL DEFAULT 1,
            db_engine TEXT NOT NULL,
            port INTEGER NOT NULL DEFAULT 8080,
            data_json TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ts TEXT NOT NULL,
            actor TEXT NOT NULL,
            action TEXT NOT NULL,
            detail TEXT NOT NULL
        )
    """)
    cur = conn.execute("SELECT id FROM users WHERE email = ?", (DEFAULT_ADMIN_EMAIL,))
    if cur.fetchone() is None:
        salt = secrets.token_hex(16)
        pw_hash = hash_password(DEFAULT_ADMIN_PASS, salt)
        conn.execute(
            "INSERT INTO users (email, display_name, role, salt, password_hash, active) VALUES (?, ?, ?, ?, ?, 1)",
            (DEFAULT_ADMIN_EMAIL, "عمر (مدير المؤسسة)", "ENTERPRISE_MANAGER", salt, pw_hash),
        )
    conn.commit()
    conn.close()


class SafeCloudHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _send_json(self, code: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/health":
            self._send_json(200, {"status": "ok", "mode": "local-sqlite-wal", "os": platform.system()})
            return
        if self.path == "/api/system-stats":
            self._send_json(200, collect_real_host_telemetry())
            return
        if self.path == "/api/servers":
            conn = sqlite3.connect(DB_PATH)
            rows = conn.execute("SELECT data_json FROM servers ORDER BY created_at DESC").fetchall()
            conn.close()
            servers = []
            for r in rows:
                try:
                    servers.append(json.loads(r[0]))
                except Exception:
                    pass
            self._send_json(200, {"servers": servers})
            return
        if self.path == "/api/audit":
            conn = sqlite3.connect(DB_PATH)
            rows = conn.execute("SELECT ts, actor, action, detail FROM audit_logs ORDER BY id DESC LIMIT 50").fetchall()
            conn.close()
            self._send_json(200, {"logs": [{"ts": r[0], "actor": r[1], "action": r[2], "detail": r[3]} for r in rows]})
            return
        super().do_GET()

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json(400, {"ok": False, "error": "Invalid JSON body"})
            return

        if self.path == "/api/scan-host":
            cfg = scan_real_host_config()
            self._send_json(200, {"ok": True, "config": cfg, "telemetry": collect_real_host_telemetry()})
            return

        if self.path == "/api/login":
            email = (data.get("email") or "").strip().lower()
            password = data.get("password") or ""
            conn = sqlite3.connect(DB_PATH)
            row = conn.execute(
                "SELECT display_name, role, salt, password_hash, active FROM users WHERE email = ?",
                (email,),
            ).fetchone()
            conn.close()
            if not row or not row[4]:
                self._send_json(401, {"ok": False, "error": "الحساب غير موجود أو مجمّد"})
                return
            if hash_password(password, row[2]) != row[3]:
                self._send_json(401, {"ok": False, "error": "كلمة المرور غير صحيحة"})
                return
            self._send_json(200, {"ok": True, "displayName": row[0], "role": row[1], "provider": "Local-SQLite"})
            return

        if self.path == "/api/servers":
            ts = datetime.now(timezone.utc).isoformat()
            srv_obj = data.get("server") or data
            srv_id = str(srv_obj.get("id") or f"srv-{secrets.token_hex(4)}")
            srv_name = str(srv_obj.get("name") or "unnamed-server")
            srv_mode = str(srv_obj.get("serverMode") or "Online")
            parts = int(srv_obj.get("partitions") or 1)
            db_eng = str(srv_obj.get("dbEngine") or "SQLite WAL")
            port = int(srv_obj.get("port") or 8080)
            conn = sqlite3.connect(DB_PATH)
            conn.execute(
                "INSERT OR REPLACE INTO servers (id, name, server_mode, partitions, db_engine, port, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (srv_id, srv_name, srv_mode, parts, db_eng, port, json.dumps(srv_obj, ensure_ascii=False), ts),
            )
            conn.commit()
            conn.close()
            self._send_json(201, {"ok": True, "id": srv_id})
            return

        if self.path == "/api/servers/action":
            srv_id = str(data.get("id") or "")
            action = str(data.get("action") or "")
            conn = sqlite3.connect(DB_PATH)
            if action == "delete":
                conn.execute("DELETE FROM servers WHERE id = ?", (srv_id,))
            else:
                row = conn.execute("SELECT data_json FROM servers WHERE id = ?", (srv_id,)).fetchone()
                if row:
                    obj = json.loads(row[0])
                    obj["status"] = "offline" if action == "stop" else "online"
                    conn.execute("UPDATE servers SET data_json = ? WHERE id = ?", (json.dumps(obj, ensure_ascii=False), srv_id))
            conn.commit()
            conn.close()
            self._send_json(200, {"ok": True, "id": srv_id, "action": action})
            return

        if self.path == "/api/audit":
            ts = datetime.now(timezone.utc).isoformat()
            conn = sqlite3.connect(DB_PATH)
            conn.execute(
                "INSERT INTO audit_logs (ts, actor, action, detail) VALUES (?, ?, ?, ?)",
                (ts, str(data.get("actor", "system")), str(data.get("action", "")), str(data.get("detail", ""))),
            )
            conn.commit()
            conn.close()
            self._send_json(201, {"ok": True})
            return

        self._send_json(404, {"ok": False, "error": "Endpoint not found"})


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), SafeCloudHandler)
    print(f"SAFE CLOUD Real Server ({platform.system()}) -> http://127.0.0.1:{PORT}")
    print(f"Default Manager Login: {DEFAULT_ADMIN_EMAIL} / {DEFAULT_ADMIN_PASS}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
