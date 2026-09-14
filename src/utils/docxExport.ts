/**
 * =======================================================================
 * EXPORTADOR DE ACTAS OFICIALES A FORMATO MICROSOFT WORD (.DOCX)
 * INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH
 * "Tu proyecto de Universidad"
 * 
 * Autoría: Desarrollado por Yesith Carvajalino
 * Metadatos y firma digital del documento atribuidos a Yesith Carvajalino
 * =======================================================================
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
  Footer,
  PageNumber,
} from 'docx';
import { ActaOficial } from '../types';

export async function generateDocxBlob(acta: ActaOficial): Promise<Blob> {
  const primaryNavy = '1E3A8A';
  const lightGrayBg = 'F1F5F9';
  const borderGray = 'CBD5E1';
  const textDark = '0F172A';

  const cellBorder = {
    top: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
    left: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
    right: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
  };

  const headerCellBorder = {
    top: { style: BorderStyle.SINGLE, size: 1, color: primaryNavy },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: primaryNavy },
    left: { style: BorderStyle.SINGLE, size: 1, color: primaryNavy },
    right: { style: BorderStyle.SINGLE, size: 1, color: primaryNavy },
  };

  // Section 1: Asistentes Rows
  const asistentesHeaderRow = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        width: { size: 10, type: WidthType.PERCENTAGE },
        shading: { fill: primaryNavy, type: ShadingType.CLEAR },
        borders: headerCellBorder,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: 'N°', bold: true, color: 'FFFFFF', size: 18 }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 50, type: WidthType.PERCENTAGE },
        shading: { fill: primaryNavy, type: ShadingType.CLEAR },
        borders: headerCellBorder,
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            children: [
              new TextRun({
                text: 'Nombre Completo',
                bold: true,
                color: 'FFFFFF',
                size: 18,
              }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 40, type: WidthType.PERCENTAGE },
        shading: { fill: primaryNavy, type: ShadingType.CLEAR },
        borders: headerCellBorder,
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            children: [
              new TextRun({
                text: 'Cargo / Rol',
                bold: true,
                color: 'FFFFFF',
                size: 18,
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const asistentesRows = acta.asistentes.map((asistente, idx) => {
    return new TableRow({
      children: [
        new TableCell({
          borders: cellBorder,
          shading: { fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC', type: ShadingType.CLEAR },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: `${asistente.numero || idx + 1}`, size: 18 }),
              ],
            }),
          ],
        }),
        new TableCell({
          borders: cellBorder,
          shading: { fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC', type: ShadingType.CLEAR },
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: asistente.nombreCompleto, bold: true, size: 18 }),
              ],
            }),
          ],
        }),
        new TableCell({
          borders: cellBorder,
          shading: { fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC', type: ShadingType.CLEAR },
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: asistente.cargoRol, size: 18 }),
              ],
            }),
          ],
        }),
      ],
    });
  });

  const tableAsistentes = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [asistentesHeaderRow, ...asistentesRows],
  });

  // Section 4: Compromisos Rows
  const compromisosHeaderRow = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        width: { size: 8, type: WidthType.PERCENTAGE },
        shading: { fill: primaryNavy, type: ShadingType.CLEAR },
        borders: headerCellBorder,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: 'N°', bold: true, color: 'FFFFFF', size: 18 }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 52, type: WidthType.PERCENTAGE },
        shading: { fill: primaryNavy, type: ShadingType.CLEAR },
        borders: headerCellBorder,
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            children: [
              new TextRun({
                text: 'Compromiso / Acción',
                bold: true,
                color: 'FFFFFF',
                size: 18,
              }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 22, type: WidthType.PERCENTAGE },
        shading: { fill: primaryNavy, type: ShadingType.CLEAR },
        borders: headerCellBorder,
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            children: [
              new TextRun({
                text: 'Responsable',
                bold: true,
                color: 'FFFFFF',
                size: 18,
              }),
            ],
          }),
        ],
      }),
      new TableCell({
        width: { size: 18, type: WidthType.PERCENTAGE },
        shading: { fill: primaryNavy, type: ShadingType.CLEAR },
        borders: headerCellBorder,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'Fecha Límite',
                bold: true,
                color: 'FFFFFF',
                size: 18,
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const compromisosRows = acta.matrizCompromisos.map((item, idx) => {
    return new TableRow({
      children: [
        new TableCell({
          borders: cellBorder,
          shading: { fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC', type: ShadingType.CLEAR },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: `${item.numero || idx + 1}`, size: 18 }),
              ],
            }),
          ],
        }),
        new TableCell({
          borders: cellBorder,
          shading: { fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC', type: ShadingType.CLEAR },
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: item.compromisoAccion, size: 18 }),
              ],
            }),
          ],
        }),
        new TableCell({
          borders: cellBorder,
          shading: { fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC', type: ShadingType.CLEAR },
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: item.responsable, bold: true, size: 18 }),
              ],
            }),
          ],
        }),
        new TableCell({
          borders: cellBorder,
          shading: { fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC', type: ShadingType.CLEAR },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: item.fechaLimite, size: 18 }),
              ],
            }),
          ],
        }),
      ],
    });
  });

  const tableCompromisos = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [compromisosHeaderRow, ...compromisosRows],
  });

  // Official Institutional 3-Column Header Table (Image 1: Logo | FORMATO DE REUNIONES | EY-FO 55 version: 04 23/09/2025)
  const headerFormatBorder = {
    top: { style: BorderStyle.SINGLE, size: 2, color: '000000' },
    bottom: { style: BorderStyle.SINGLE, size: 2, color: '000000' },
    left: { style: BorderStyle.SINGLE, size: 2, color: '000000' },
    right: { style: BorderStyle.SINGLE, size: 2, color: '000000' },
  };

  const tableFormatoHeader = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          // Cell 1: Official Logo / Branding Column (~33%)
          new TableCell({
            width: { size: 33, type: WidthType.PERCENTAGE },
            borders: headerFormatBorder,
            shading: { fill: 'FFFFFF', type: ShadingType.CLEAR },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 20 },
                children: [
                  new TextRun({ text: 'ELYON ', bold: true, size: 24, color: '3A3A3A' }),
                  new TextRun({ text: 'YIREH', bold: true, size: 24, color: '76B82A' }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 60 },
                children: [
                  new TextRun({ text: 'Tu proyecto de Universidad', italics: true, size: 16, color: '4A4A4A' }),
                ],
              }),
            ],
          }),
          // Cell 2: Central Title "FORMATO DE REUNIONES" (~45%)
          new TableCell({
            width: { size: 45, type: WidthType.PERCENTAGE },
            borders: headerFormatBorder,
            shading: { fill: 'FFFFFF', type: ShadingType.CLEAR },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 120, after: 60 },
                children: [
                  new TextRun({
                    text: 'FORMATO DE REUNIONES',
                    bold: true,
                    size: 26,
                    color: '000000',
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 60 },
                children: [
                  new TextRun({
                    text: `ACTA N° ${acta.encabezado.numeroActa}`,
                    bold: true,
                    size: 18,
                    color: '1E3A8A',
                  }),
                ],
              }),
            ],
          }),
          // Cell 3: Official Quality Metadata (~22%)
          // EY-FO 55
          // version: 04
          // 23/09/2025
          new TableCell({
            width: { size: 22, type: WidthType.PERCENTAGE },
            borders: headerFormatBorder,
            shading: { fill: 'FFFFFF', type: ShadingType.CLEAR },
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                spacing: { before: 60, after: 20 },
                children: [
                  new TextRun({ text: 'EY-FO 55', bold: true, size: 18, color: '000000' }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.LEFT,
                spacing: { after: 20 },
                children: [
                  new TextRun({ text: 'version: 04', bold: true, size: 18, color: '000000' }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.LEFT,
                spacing: { after: 60 },
                children: [
                  new TextRun({ text: '23/09/2025', bold: true, size: 18, color: '000000' }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // Table Encabezado General
  const tableEncabezado = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 25, type: WidthType.PERCENTAGE },
            shading: { fill: lightGrayBg, type: ShadingType.CLEAR },
            borders: cellBorder,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'FECHA:', bold: true, size: 18, color: primaryNavy }),
                  new TextRun({ text: ` ${acta.encabezado.fecha}`, size: 18 }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            shading: { fill: lightGrayBg, type: ShadingType.CLEAR },
            borders: cellBorder,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'HORARIO:', bold: true, size: 18, color: primaryNavy }),
                  new TextRun({ text: ` ${acta.encabezado.horario}`, size: 18 }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            shading: { fill: lightGrayBg, type: ShadingType.CLEAR },
            borders: cellBorder,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'LUGAR:', bold: true, size: 18, color: primaryNavy }),
                  new TextRun({ text: ` ${acta.encabezado.lugar}`, size: 18 }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 15, type: WidthType.PERCENTAGE },
            shading: { fill: lightGrayBg, type: ShadingType.CLEAR },
            borders: cellBorder,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'ESTADO:', bold: true, size: 18, color: primaryNavy }),
                  new TextRun({ text: ` ${acta.encabezado.estado}`, bold: true, color: '15803D', size: 18 }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            columnSpan: 4,
            shading: { fill: 'FFFFFF', type: ShadingType.CLEAR },
            borders: cellBorder,
            children: [
              new Paragraph({
                spacing: { before: 80, after: 80 },
                children: [
                  new TextRun({ text: 'OBJETIVO DE LA REUNIÓN: ', bold: true, size: 18, color: primaryNavy }),
                  new TextRun({ text: acta.encabezado.objetivo, size: 18 }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // Section 2: Agenda Paragraphs
  const agendaParagraphs = acta.ordenDelDia.map((tema, i) => {
    return new Paragraph({
      spacing: { before: 40, after: 40 },
      children: [
        new TextRun({ text: `${i + 1}. `, bold: true, color: primaryNavy, size: 20 }),
        new TextRun({ text: tema, size: 20 }),
      ],
    });
  });

  // Section 3: Desarrollo de Temas
  const desarrolloParagraphs: Paragraph[] = [];
  acta.desarrolloTemas.forEach((tema, idx) => {
    desarrolloParagraphs.push(
      new Paragraph({
        spacing: { before: 140, after: 60 },
        children: [
          new TextRun({
            text: `3.${idx + 1}. ${tema.titulo}`,
            bold: true,
            color: primaryNavy,
            size: 20,
          }),
        ],
      })
    );
    desarrolloParagraphs.push(
      new Paragraph({
        spacing: { before: 40, after: 120 },
        alignment: AlignmentType.JUSTIFIED,
        children: [
          new TextRun({
            text: tema.desarrollo,
            size: 20,
          }),
        ],
      })
    );
  });

  // Section 5: Firmas Grid Table
  const firmaCells: TableCell[] = [];
  const firmaRows: TableRow[] = [];

  acta.asistentes.forEach((asistente) => {
    firmaCells.push(
      new TableCell({
        width: { size: 50, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.NONE },
          bottom: { style: BorderStyle.NONE },
          left: { style: BorderStyle.NONE },
          right: { style: BorderStyle.NONE },
        },
        children: [
          new Paragraph({
            spacing: { before: 300, after: 40 },
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: '________________________________________',
                bold: true,
                color: '64748B',
                size: 18,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: asistente.nombreCompleto,
                bold: true,
                size: 18,
                color: textDark,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: asistente.cargoRol,
                size: 16,
                color: '475569',
              }),
            ],
          }),
        ],
      })
    );
  });

  // Group signature cells by 2 per row
  for (let i = 0; i < firmaCells.length; i += 2) {
    const rowChildren = [firmaCells[i]];
    if (firmaCells[i + 1]) {
      rowChildren.push(firmaCells[i + 1]);
    } else {
      rowChildren.push(
        new TableCell({
          width: { size: 50, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.NONE },
            bottom: { style: BorderStyle.NONE },
            left: { style: BorderStyle.NONE },
            right: { style: BorderStyle.NONE },
          },
          children: [new Paragraph({})],
        })
      );
    }
    firmaRows.push(new TableRow({ children: rowChildren }));
  }

  const tableFirmas = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: firmaRows,
  });

  // Build Document
  const doc = new Document({
    creator: 'Yesith Carvajalino',
    title: `Acta de Reunión Oficial - ${acta.encabezado.numeroActa}`,
    description: 'Acta oficial institucional. Desarrollado por Yesith Carvajalino.',
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1100,
              right: 1100,
              bottom: 1100,
              left: 1100,
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'Acta Oficial Elyon Yireh | Autor: Desarrollado por Yesith Carvajalino | Página ',
                    size: 16,
                    color: '94A3B8',
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 16,
                    color: '94A3B8',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // INSTITUTIONAL HEADER (Exact Formato de Reuniones from Image 1)
          tableFormatoHeader,

          new Paragraph({
            spacing: { before: 140, after: 80 },
            children: [],
          }),

          // ENCABEZADO
          tableEncabezado,

          // SECTION 1: ASISTENTES Y PARTICIPANTES
          new Paragraph({
            spacing: { before: 240, after: 80 },
            children: [
              new TextRun({
                text: '1. ASISTENTES Y PARTICIPANTES',
                bold: true,
                size: 22,
                color: primaryNavy,
              }),
            ],
          }),
          tableAsistentes,

          // SECTION 2: ORDEN DEL DÍA / AGENDA
          new Paragraph({
            spacing: { before: 240, after: 80 },
            children: [
              new TextRun({
                text: '2. ORDEN DEL DÍA / AGENDA',
                bold: true,
                size: 22,
                color: primaryNavy,
              }),
            ],
          }),
          ...agendaParagraphs,

          // SECTION 3: DESARROLLO DE TEMAS TRATADOS
          new Paragraph({
            spacing: { before: 240, after: 80 },
            children: [
              new TextRun({
                text: '3. DESARROLLO DE TEMAS TRATADOS',
                bold: true,
                size: 22,
                color: primaryNavy,
              }),
            ],
          }),
          ...desarrolloParagraphs,

          // SECTION 4: MATRIZ DE COMPROMISOS Y RESPONSABILIDADES
          new Paragraph({
            spacing: { before: 240, after: 80 },
            children: [
              new TextRun({
                text: '4. MATRIZ DE COMPROMISOS Y RESPONSABILIDADES',
                bold: true,
                size: 22,
                color: primaryNavy,
              }),
            ],
          }),
          tableCompromisos,

          // SECTION 5: BLOQUE OFICIAL DE FIRMAS
          new Paragraph({
            spacing: { before: 260, after: 120 },
            children: [
              new TextRun({
                text: '5. BLOQUE OFICIAL DE FIRMAS',
                bold: true,
                size: 22,
                color: primaryNavy,
              }),
            ],
          }),
          new Paragraph({
            spacing: { before: 40, after: 120 },
            children: [
              new TextRun({
                text: acta.pieConstancia || 'En constancia de lo actuado, firman los presentes:',
                italics: true,
                size: 19,
                color: '334155',
              }),
            ],
          }),
          tableFirmas,
        ],
      },
    ],
  });

  return await Packer.toBlob(doc);
}
