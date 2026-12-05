# W7-04: Port and Networking Allocation Matrix

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Host IP (LAN):** `192.168.100.8`  
**Loopback IP:** `127.0.0.1`  
**Android Virtual Device Alias:** `10.0.2.2`  

---

## 1. Port Allocation Table

| Service | Port | Protocol | Binding Host | Primary Access URL | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Firebase Auth** | `9099` | HTTP | `0.0.0.0` | `http://localhost:9099` | Identity minting & token verification |
| **Cloud Firestore** | `8085` | HTTP/gRPC | `0.0.0.0` | `http://localhost:8085` | Document database for catalog & batches |
| **Cloud Storage** | `9199` | HTTP | `0.0.0.0` | `http://localhost:9199` | Medicine packaging images and lab certificates |
| **Emulator UI** | `4000` | HTTP | `0.0.0.0` | `http://localhost:4000` | Visual administrative console for emulators |
| **Emulator Hub** | `4400` | HTTP | `127.0.0.1` | `http://localhost:4400` | Inter-process emulator coordinator |
| **Next.js Web Portal** | `3000` | HTTP | `0.0.0.0` | `http://localhost:3000` | Company & Admin Web Applications |

---

## 2. Port Conflict Analysis & Mitigation

During system boot, port 8080 was discovered to be in listen state by Windows `AgentService`:
```
LocalAddress: ::
LocalPort:    8080
ProcessName:  AgentService
PID:          4580
```

### Mitigation Strategy:
Rather than killing or interfering with Windows host system processes:
1. Re-mapped Firestore emulator to **port 8085**.
2. Automated port collision detection in `scripts/check-medscan-local.ps1`.
3. Updated Next.js Client SDK (`client.ts`) and Server SDK (`.env.local`) to read `NEXT_PUBLIC_FIRESTORE_EMULATOR_PORT || 8085`.
4. Updated mobile `main.dart` with fallback `defaultValue: 8085`.

---

## 3. Network Path Matrix by Client Type

```
1. Next.js Server Actions (Node.js)  --> 127.0.0.1:8085 (Direct TCP)
2. Desktop Web Browser (Chrome/Edge)  --> localhost:3000 & localhost:8085
3. Android Virtual Device (AVD)       --> 10.0.2.2:8085 & 10.0.2.2:9099
4. Physical Phone (Wi-Fi LAN)         --> 192.168.100.8:8085 & 192.168.100.8:9099
```
