# Fragenbank – Qualitätsprüfung

**Prüfstand: 02.12.2026 · Stand des Hauptzweigs `main`**

## Umfang

| Bereich | Ergebnis |
|---|---:|
| Themen | 20 |
| Lektionen | 84 |
| Fragen | 466 |
| Themen mit mindestens 15 Fragen | 20 von 20 |
| Fragen mit Erklärung | 466 von 466 |
| Fragen mit mindestens vier Antwortoptionen | 466 von 466 |
| Fragen mit gültigen Antwortindizes | 466 von 466 |
| Verwaiste Themen-/Lektionsverweise | 0 |
| Doppelte Fragetexte nach Bereinigung | 0 |

## Festgestellte und behobene Wiederholung

Die Frage „Welche Aussage zu Petechien ist richtig?“ kam in den Lektionen `ha1` und `ha2` vor. Die Frage in `ha2` wurde präzisiert zu:

> Welche klinische Eigenschaft hilft, Petechien von anderen roten Hautveränderungen abzugrenzen?

Die Antwort bleibt: punktförmige Einblutungen, die typischerweise nicht wegdrückbar sind. Die Erklärung wurde um die klinische Bedeutung bei Fieber oder schwerem Krankheitsgefühl ergänzt.

## Themenverteilung

| Thema-ID | Fragen |
|---|---:|
| recht | 37 |
| infekt | 40 |
| psych | 44 |
| nerv | 24 |
| ortho | 30 |
| anam | 23 |
| notf | 24 |
| herz | 21 |
| gefaess | 18 |
| patho | 19 |
| gyn | 19 |
| verd | 19 |
| lgp | 19 |
| niere | 18 |
| atem | 19 |
| blut | 19 |
| endo | 18 |
| haut | 19 |
| sinne | 18 |
| lab | 18 |

## Grenzen dieser Prüfung

Diese automatische Prüfung kontrolliert Datenstruktur, Zuordnungen, Antwortindizes, Erklärungen und exakte Textduplikate. Sie bestätigt **nicht**, dass jede medizinische Aussage fachlich richtig oder jede Distraktor-Antwort didaktisch optimal ist. Dafür folgt eine inhaltliche Prüfung gegen aktuelle amtliche Quellen und Leitlinien; klinisch kritische Aussagen werden nicht allein durch einen automatischen Test freigegeben.

## Dauerhafte Qualitätssicherung

Die Prüfungen laufen in GitHub Actions zusammen mit den Syntax-, Bildzuordnungs-, Lehrplan-, medizinischen Sicherheits- und PWA-Prüfungen. Zusätzlich kontrolliert `validate-progress-backup.cjs` die sichere Sicherung und Wiederherstellung des Lernstands.

`validate-question-bank.cjs` prüft diese Kriterien künftig bei jedem Push und Pull Request. Die bestehenden sechs Musterprüfungen und deren Fragenbestand werden durch diese Prüfung nicht verändert.
