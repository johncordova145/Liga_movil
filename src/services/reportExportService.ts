import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { GameMatch, StandingRow, Team, MATCH_STATUSES } from '../types/models';

export function buildStandingsHtml(rows: StandingRow[], categoryLabel: string): string {
  const generatedAt = new Date().toLocaleString('es-PE');
  const bodyRows = rows
    .map(
      (r, idx) => `
      <tr>
        <td style="font-weight:700">${idx + 1}</td>
        <td style="font-weight:700;text-align:left">${r.equipo} <span style="color:#64748b;font-weight:400">(${r.category.toUpperCase()})</span></td>
        <td>${r.pj}</td>
        <td>${r.pg}</td>
        <td>${r.pp}</td>
        <td>${r.pf}</td>
        <td>${r.pc}</td>
        <td>${r.dif > 0 ? '+' + r.dif : r.dif}</td>
        <td style="font-weight:700;color:#b45309">${r.puntos}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
  <html lang="es">
  <head>
    <meta charset="UTF-8" />
    <title>Tabla de Posiciones FIBA - Abancay</title>
    <style>
      body { font-family: Arial, sans-serif; color: #0f172a; padding: 24px; }
      h1 { margin: 0 0 4px; font-size: 18px; color: #0f172a; }
      p.sub { margin: 0 0 16px; font-size: 12px; color: #475569; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th { background: #0f172a; color: #facc15; padding: 8px 6px; text-align: center; }
      td { border-bottom: 1px solid #e2e8f0; padding: 8px 6px; text-align: center; }
      tr:nth-child(even) { background: #f8fafc; }
      .footer { margin-top: 16px; font-size: 11px; color: #64748b; }
    </style>
  </head>
  <body>
    <h1>TABLA DE POSICIONES OFICIAL (REGLAS FIBA)</h1>
    <p class="sub">Liga Distrital de Basketball Abancay — Categoría: ${categoryLabel} | Emitido: ${generatedAt}</p>
    <table>
      <thead>
        <tr>
          <th>POS</th><th style="text-align:left">EQUIPO</th><th>PJ</th><th>PG</th><th>PP</th><th>PF</th><th>PC</th><th>DIF</th><th>PTS</th>
        </tr>
      </thead>
      <tbody>
        ${bodyRows || '<tr><td colspan="9">No hay equipos registrados.</td></tr>'}
      </tbody>
    </table>
    <p class="footer">Sistema FIBA: Victoria = 2 pts | Derrota = 1 pt | Desempate: Puntos, DIF, Puntos a Favor (PF).</p>
  </body>
  </html>`;
}

export function buildCalendarHtml(
  matches: GameMatch[],
  teams: Team[],
  monthLabel: string,
  categoryLabel: string
): string {
  const generatedAt = new Date().toLocaleString('es-PE');
  const teamMap = new Map(teams.map((t) => [t.id, t]));

  const rowsHtml = matches
    .map((m) => {
      const home = teamMap.get(m.homeTeamId);
      const away = teamMap.get(m.awayTeamId);
      const dt = new Date(m.playedAt);
      const dateStr = dt.toLocaleDateString('es-PE');
      const timeStr = dt.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
      const score =
        m.status !== 'scheduled' && m.homeScore !== null && m.awayScore !== null
          ? `${m.homeScore} - ${m.awayScore}`
          : 'vs';

      return `
      <tr>
        <td>${dateStr} ${timeStr}</td>
        <td style="text-align:left;font-weight:700">${home?.name ?? 'Local'} ${score} ${away?.name ?? 'Visita'}</td>
        <td>${(home?.category ?? '').toUpperCase()}</td>
        <td>${m.venue ?? 'Coliseo Cerrado de Abancay'}</td>
        <td>${MATCH_STATUSES[m.status]}</td>
      </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
  <html lang="es">
  <head>
    <meta charset="UTF-8" />
    <title>Calendario Oficial - Abancay</title>
    <style>
      body { font-family: Arial, sans-serif; color: #0f172a; padding: 24px; }
      h1 { margin: 0 0 4px; font-size: 18px; }
      p.sub { margin: 0 0 16px; font-size: 12px; color: #475569; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th { background: #0f172a; color: #facc15; padding: 8px 6px; text-align: center; }
      td { border-bottom: 1px solid #e2e8f0; padding: 8px 6px; text-align: center; }
    </style>
  </head>
  <body>
    <h1>CALENDARIO OFICIAL DE PARTIDOS</h1>
    <p class="sub">Mes: ${monthLabel} | Categoría: ${categoryLabel} | Emitido: ${generatedAt}</p>
    <table>
      <thead>
        <tr>
          <th>FECHA / HORA</th><th style="text-align:left">ENCUENTRO</th><th>CATEGORÍA</th><th>SEDE</th><th>ESTADO</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml || '<tr><td colspan="5">Sin partidos programados en este período.</td></tr>'}
      </tbody>
    </table>
  </body>
  </html>`;
}

export async function exportHtmlAsPdfOrPrint(html: string): Promise<void> {
  if (Platform.OS === 'web') {
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.print();
    } else {
      await Print.printAsync({ html });
    }
    return;
  }

  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Exportar Reporte Oficial FIBA',
    });
  } else {
    await Print.printAsync({ html });
  }
}
