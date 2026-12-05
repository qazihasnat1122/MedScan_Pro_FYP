# W7-14: Windows PowerShell Operational Scripts Guide

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Platform:** Windows 10 / 11 PowerShell 5.1 & PowerShell 7+  
**Location:** Root `scripts/` directory  

---

## 1. Script Inventory

MedScan Pro provides a comprehensive suite of six single-command PowerShell scripts:

| Script | Purpose | When to Use |
| :--- | :--- | :--- |
| `.\scripts\check-medscan-local.ps1` | Diagnostic & readiness check | Before starting demo; checks toolchain, ports, LAN IP |
| `.\scripts\start-medscan-local.ps1` | Complete demo launcher | Starts emulators, seeds data, launches Next.js web portal |
| `.\scripts\stop-medscan-local.ps1` | Graceful shutdown | Stops all emulator and web background processes |
| `.\scripts\seed-medscan-local.ps1` | Data seeder | Re-seeds 5 accounts, 3 companies, 3 medicines, batches |
| `.\scripts\backup-medscan-local.ps1` | Snapshot export | Saves current demo state to `emulator-data/` |
| `.\scripts\restore-medscan-local.ps1`| Snapshot restore | Boots emulators pre-loaded with saved snapshot |

---

## 2. Usage Examples

### Running Diagnostic Check
```powershell
.\scripts\check-medscan-local.ps1
```

### Starting the Demo Environment
```powershell
.\scripts\start-medscan-local.ps1
```

### Stopping Services
```powershell
.\scripts\stop-medscan-local.ps1
```
