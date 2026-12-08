import { Player, PLAYER_POSITIONS, PlayerPosition } from '../types/models';

export interface CsvImportResult {
  validPlayers: Omit<Player, 'id'>[];
  errors: string[];
}

export const CSV_TEMPLATE_CONTENT =
  '\uFEFFfirst_name,last_name,jersey_number,position,height_cm,birthdate\n' +
  'Carlos,Quispe,4,base,178,2002-05-14\n' +
  'Diego,Huaman,15,pivot,196,2001-11-20\n';

export function normalizePlayerPosition(raw: string): PlayerPosition | null {
  const clean = raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '_');

  if (clean in PLAYER_POSITIONS) {
    return clean as PlayerPosition;
  }
  if (clean === 'ala_pivot' || clean === 'alapivot' || clean === 'alero_pivot') {
    return 'ala_pivot';
  }
  return null;
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeBirthdate(raw: string | undefined): { value: string | null; error?: string } {
  if (!raw || raw.trim() === '') {
    return { value: null };
  }
  const trimmed = raw.trim();
  const ddmmyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (ddmmyyyy) {
    const [, dd, mm, yyyy] = ddmmyyyy;
    return { value: `${yyyy}-${mm}-${dd}` };
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return { value: trimmed };
  }
  return { value: null, error: 'formato de fecha inválido (usa YYYY-MM-DD o DD/MM/YYYY)' };
}

/**
 * Parseo y validación de importación masiva CSV de jugadores (HU-10).
 */
export function parsePlayersCsv(
  csvText: string,
  teamId: string,
  existingPlayersInTeam: Player[]
): CsvImportResult {
  const lines = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  if (lines.length < 2) {
    return {
      validPlayers: [],
      errors: ['El archivo CSV está vacío o no contiene filas de jugadores.'],
    };
  }

  const headerLine = lines[0].replace(/^\uFEFF/, '');
  const semiCount = (headerLine.match(/;/g) || []).length;
  const commaCount = (headerLine.match(/,/g) || []).length;
  const delimiter = semiCount > commaCount ? ';' : ',';

  const headers = parseCsvLine(headerLine, delimiter).map((h) => h.toLowerCase());
  const required = ['first_name', 'last_name', 'jersey_number', 'position'];
  const missing = required.filter((col) => !headers.includes(col));

  if (missing.length > 0) {
    return {
      validPlayers: [],
      errors: [`Faltan columnas obligatorias en el encabezado: ${missing.join(', ')}.`],
    };
  }

  const existingJerseys = new Set(existingPlayersInTeam.map((p) => Number(p.jerseyNumber)));
  const seenInCsv = new Set<number>();
  const validPlayers: Omit<Player, 'id'>[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;

    const lineNumber = i + 1;
    const cells = parseCsvLine(lines[i], delimiter);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) row[h] = (cells[idx] ?? '').trim();
    });

    const firstName = row['first_name'] ?? '';
    const lastName = row['last_name'] ?? '';
    const jerseyStr = row['jersey_number'] ?? '';
    const posStr = row['position'] ?? '';
    const heightStr = row['height_cm'] ?? '';

    if (!firstName || !lastName) {
      errors.push(`Fila ${lineNumber}: Nombre y apellido son obligatorios.`);
      continue;
    }

    const jersey = Number(jerseyStr);
    if (!Number.isInteger(jersey) || jersey < 0 || jersey > 99) {
      errors.push(`Fila ${lineNumber}: El dorsal "${jerseyStr}" debe ser un entero entre 0 y 99.`);
      continue;
    }

    if (existingJerseys.has(jersey)) {
      errors.push(`Fila ${lineNumber}: El dorsal #${jersey} ya existe en este equipo.`);
      continue;
    }

    if (seenInCsv.has(jersey)) {
      errors.push(`Fila ${lineNumber}: El dorsal #${jersey} está duplicado dentro del CSV.`);
      continue;
    }

    const position = normalizePlayerPosition(posStr);
    if (!position) {
      errors.push(
        `Fila ${lineNumber}: Posición "${posStr}" inválida (usa base, escolta, alero, ala_pivot o pivot).`
      );
      continue;
    }

    let heightCm: number | null = null;
    if (heightStr !== '') {
      const parsedHeight = Number(heightStr);
      if (!Number.isInteger(parsedHeight) || parsedHeight < 100 || parsedHeight > 250) {
        errors.push(`Fila ${lineNumber}: La estatura "${heightStr}" debe estar entre 100 y 250 cm.`);
        continue;
      }
      heightCm = parsedHeight;
    }

    const bd = normalizeBirthdate(row['birthdate']);
    if (bd.error) {
      errors.push(`Fila ${lineNumber}: ${bd.error}.`);
      continue;
    }

    seenInCsv.add(jersey);
    validPlayers.push({
      teamId,
      firstName: firstName.slice(0, 80),
      lastName: lastName.slice(0, 80),
      jerseyNumber: jersey,
      position,
      heightCm,
      birthdate: bd.value,
      photoUrl: null,
    });
  }

  return { validPlayers, errors };
}
