# W7-02: Local Emulator Suite Architecture & Topology

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Target Project:** `demo-medscan-local`  
**Cloud Budget Incurred:** $0.00  

---

## 1. Architectural Overview

The MedScan Pro demonstration architecture relies completely on the Firebase Local Emulator Suite. By leveraging Firebase's `demo-` project namespace (`demo-medscan-local`), all network communication, user identity management, and document storage remain strictly confined to local loopback and LAN network interfaces.

```mermaid
flowchart TD
    subgraph Host["Windows Host Machine"]
        subgraph Emulators["Firebase Local Emulator Suite (demo-medscan-local)"]
            Auth["Auth Emulator\n(0.0.0.0:9099)"]
            Firestore["Cloud Firestore\n(0.0.0.0:8085)"]
            Storage["Cloud Storage\n(0.0.0.0:9199)"]
            UI["Emulator Suite UI\n(0.0.0.0:4000)"]
            Hub["Emulator Hub\n(127.0.0.1:4400)"]
        end

        subgraph WebApp["Next.js 14 Web Portal (Port 3000)"]
            CompanyPortal["Company Portal (/company)"]
            AdminPortal["Admin Portal (/admin)"]
            AdminSDK["Firebase Admin SDK\n(Server-Side)"]
            ClientSDK["Firebase Client SDK\n(Browser-Side)"]
        end
        
        AdminSDK -->|TCP 8085| Firestore
        AdminSDK -->|TCP 9099| Auth
        ClientSDK -->|HTTP 9099| Auth
        ClientSDK -->|HTTP 8085| Firestore
        ClientSDK -->|HTTP 9199| Storage
    end

    subgraph MobileClients["Mobile Clients"]
        AVD["Android Emulator (AVD)\n10.0.2.2"]
        Phone["Physical Android Phone\n(192.168.100.8 via Wi-Fi)"]
    end

    AVD -->|10.0.2.2:9099| Auth
    AVD -->|10.0.2.2:8085| Firestore
    AVD -->|10.0.2.2:9199| Storage

    Phone -->|192.168.100.8:9099| Auth
    Phone -->|192.168.100.8:8085| Firestore
    Phone -->|192.168.100.8:9199| Storage
```

---

## 2. Configuration Parameters

### `firebase.json`
```json
{
  "firestore": {
    "rules": "firestore.rules"
  },
  "storage": {
    "rules": "storage.rules"
  },
  "emulators": {
    "auth": {
      "host": "0.0.0.0",
      "port": 9099
    },
    "firestore": {
      "host": "0.0.0.0",
      "port": 8085
    },
    "storage": {
      "host": "0.0.0.0",
      "port": 9199
    },
    "ui": {
      "enabled": true,
      "host": "0.0.0.0",
      "port": 4000
    },
    "singleProjectMode": true
  }
}
```

### Key Invariants
1. **Binding Host `0.0.0.0`**: Every emulator listens on all network interfaces (`0.0.0.0`), allowing both local loopback (`localhost` / `127.0.0.1`) and physical external devices over local Wi-Fi (`192.168.x.x`) to access services.
2. **Dedicated Firestore Port `8085`**: Port 8085 is allocated to prevent clashes with common local microservices.
3. **Single Project Mode**: Enforces `demo-medscan-local` isolation across all ports.
