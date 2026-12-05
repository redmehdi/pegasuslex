# Directorio verificado (Red de migrantes y diásporas)

`entries.json` está vacío a propósito. Añade solo organizaciones reales cuya
información haya sido comprobada por una persona del proyecto.

Ejemplo de estructura (no es una organización real):

```json
[
  {
    "id": "oujda-ejemplo-asociacion",
    "name": "Nombre oficial de la organización",
    "kind": "asociacion",
    "country": "Marruecos",
    "city": "Oujda",
    "languages": ["dariya", "árabe", "francés"],
    "services": ["orientación administrativa"],
    "website": "https://…",
    "verifiedAt": "2027-01-15",
    "verifiedBy": "Iniciales de quien verificó",
    "notes": "Horario, condiciones, etc."
  }
]
```

`kind` admite: `asociacion`, `interpretacion`, `servicio-publico`, `asesoria`, `otro`.
