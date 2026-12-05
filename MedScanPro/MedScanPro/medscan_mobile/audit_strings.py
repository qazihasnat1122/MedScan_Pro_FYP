import os
import re
import json

root = r'c:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro\medscan_mobile\lib'

patterns = [
    ('Text', re.compile(r'Text\s*\(\s*[\'\"]([^\'\"]{2,})[\'\"]')),
    ('TextSpan', re.compile(r'TextSpan\s*\([^)]*text:\s*[\'\"]([^\'\"]{2,})[\'\"]')),
    ('hintText', re.compile(r'hintText:\s*[\'\"]([^\'\"]{2,})[\'\"]')),
    ('labelText', re.compile(r'labelText:\s*[\'\"]([^\'\"]{2,})[\'\"]')),
    ('tooltip', re.compile(r'tooltip:\s*[\'\"]([^\'\"]{2,})[\'\"]')),
    ('SnackBar', re.compile(r'SnackBar\s*\([^)]*content:\s*Text\s*\(\s*[\'\"]([^\'\"]{2,})[\'\"]')),
]

allowlist = {
    'MedScan Pro', 'MedScan', 'MedBot', 'DRAP', 'MRP', 'OCR', 'SOS', 'AI', 'GPS',
    'Panadol', 'Brufen', 'Glucophage', 'Disprin', 'Augmentin', 'Arinac', 'Flyp',
    'mg', 'ml', 'kg', 'g', 'km', 'AM', 'PM', '•', '—', '-', ':', '/', '+', '• ',
}

results = {}

for dirpath, _, filenames in os.walk(root):
    for f in filenames:
        if f.endswith('.dart') and f != 'app_strings.dart':
            filepath = os.path.join(dirpath, f)
            relpath = os.path.relpath(filepath, root).replace('\\', '/')
            with open(filepath, 'r', encoding='utf-8', errors='ignore') as fp:
                lines = fp.readlines()
            for line_no, line in enumerate(lines, 1):
                clean_line = line.strip()
                if any(clean_line.startswith(k) for k in ['//', '/*']):
                    continue
                if any(k in clean_line for k in ['debugPrint', 'log(', 'print(', 'import ', 'export ', 'const Route', 'path:']):
                    continue
                for kind, pat in patterns:
                    for match in pat.finditer(line):
                        s = match.group(1).strip()
                        if len(s) > 1 and s not in allowlist and not s.startswith('/') and not re.match(r'^[0-9\s\.\:\,\-\_\/\%\$\#\@\!]+$', s):
                            results.setdefault(relpath, []).append({'line': line_no, 'kind': kind, 'text': s})

total_strings = sum(len(v) for v in results.values())
print(f'Total files with hardcoded strings: {len(results)}')
print(f'Total hardcoded strings found: {total_strings}')

out_json = r'c:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro\medscan_mobile\localization_audit.json'
with open(out_json, 'w', encoding='utf-8') as fp:
    json.dump(results, fp, indent=2, ensure_ascii=False)

for file, items in sorted(results.items()):
    print(f'\n--- {file} ({len(items)} strings) ---')
    for item in items[:8]:
        print(f"  L{item['line']} [{item['kind']}]: {item['text']}")
    if len(items) > 8:
        print(f"  ... and {len(items)-8} more")
