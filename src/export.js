import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, ShadingType, VerticalAlign,
  PageBreak, LevelFormat, HeadingLevel,
} from 'docx'
import { saveAs } from 'file-saver'

const ORANGE = 'E85D26'
const DARK = '0F0F1A'
const WHITE = 'FFFFFF'
const BG = 'F7F8FA'
const BORDER = 'E4E6EF'
const GREEN = '22A355'
const AMBER = 'FFF4EF'
const AMBER_BORDER = 'F5C9B0'

const W = 9360 // content width DXA (A4 with 1cm margins)

const nb = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
}
const cb = (c) => ({
  top: { style: BorderStyle.SINGLE, size: 1, color: c || BORDER },
  bottom: { style: BorderStyle.SINGLE, size: 1, color: c || BORDER },
  left: { style: BorderStyle.SINGLE, size: 1, color: c || BORDER },
  right: { style: BorderStyle.SINGLE, size: 1, color: c || BORDER },
})

function sp(n) {
  return new Paragraph({ spacing: { before: 0, after: 0, line: n * 20 }, children: [new TextRun('')] })
}

function sectionHead(num, title) {
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [380, W - 380],
    borders: { top: nb.top, bottom: nb.bottom, left: nb.left, right: nb.right, insideH: nb.top, insideV: nb.top },
    rows: [new TableRow({ children: [
      new TableCell({
        borders: nb, width: { size: 380, type: WidthType.DXA },
        shading: { fill: ORANGE, type: ShadingType.CLEAR },
        margins: { top: 60, bottom: 60, left: 80, right: 80 },
        verticalAlign: VerticalAlign.CENTER,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: String(num), bold: true, color: WHITE, size: 22, font: 'Arial' })] })]
      }),
      new TableCell({
        borders: nb, width: { size: W - 380, type: WidthType.DXA },
        margins: { top: 60, bottom: 60, left: 160, right: 80 },
        verticalAlign: VerticalAlign.CENTER,
        children: [new Paragraph({ children: [new TextRun({ text: title, bold: true, color: DARK, size: 30, font: 'Arial' })] })]
      }),
    ]})]
  })
}

function subTitle(text) {
  return new Paragraph({
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER, space: 4 } },
    spacing: { before: 180, after: 80 },
    children: [new TextRun({ text: text.toUpperCase(), bold: true, color: ORANGE, size: 15, font: 'Arial' })]
  })
}

function infoCard(label, value, mono) {
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: [W],
    rows: [new TableRow({ children: [new TableCell({
      borders: { top: nb.top, bottom: nb.bottom, right: nb.right, left: { style: BorderStyle.SINGLE, size: 12, color: ORANGE } },
      width: { size: W, type: WidthType.DXA },
      shading: { fill: BG, type: ShadingType.CLEAR },
      margins: { top: 60, bottom: 60, left: 160, right: 120 },
      children: [
        new Paragraph({ spacing: { after: 30 }, children: [new TextRun({ text: label.toUpperCase(), bold: true, color: '9498AA', size: 14, font: 'Arial' })] }),
        new Paragraph({ children: [new TextRun({ text: value, color: DARK, size: 17, font: mono ? 'Courier New' : 'Arial' })] }),
      ]
    })]
  })]
  })
}

function infoCardRow(pairs) {
  const cw = Math.floor(W / pairs.length)
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: pairs.map(() => cw),
    rows: [new TableRow({ children: pairs.map(([label, value]) => new TableCell({
      borders: { top: nb.top, bottom: nb.bottom, right: nb.right, left: { style: BorderStyle.SINGLE, size: 12, color: ORANGE } },
      width: { size: cw, type: WidthType.DXA },
      shading: { fill: BG, type: ShadingType.CLEAR },
      margins: { top: 60, bottom: 60, left: 160, right: 120 },
      children: [
        new Paragraph({ spacing: { after: 30 }, children: [new TextRun({ text: label.toUpperCase(), bold: true, color: '9498AA', size: 14, font: 'Arial' })] }),
        new Paragraph({ children: [new TextRun({ text: value, color: DARK, size: 17, font: 'Arial' })] }),
      ]
    }))})]
  })
}

function dataTable(headers, rows) {
  const cw = Math.floor(W / headers.length)
  const widths = headers.map((_, i) => i === headers.length - 1 ? W - cw * (headers.length - 1) : cw)
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, children: headers.map((h, i) => new TableCell({
        borders: cb(DARK), width: { size: widths[i], type: WidthType.DXA },
        shading: { fill: DARK, type: ShadingType.CLEAR },
        margins: { top: 70, bottom: 70, left: 110, right: 110 },
        children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, color: WHITE, size: 15, font: 'Arial' })] })]
      })) }),
      ...rows.map((row, ri) => new TableRow({ children: row.map((cell, ci) => new TableCell({
        borders: cb(BORDER), width: { size: widths[ci], type: WidthType.DXA },
        shading: { fill: ri % 2 === 0 ? WHITE : BG, type: ShadingType.CLEAR },
        margins: { top: 60, bottom: 60, left: 110, right: 110 },
        children: [new Paragraph({ children: [new TextRun({ text: cell, color: '3A3D4E', size: 16, font: 'Arial' })] })]
      })) }))
    ]
  })
}

function workflowCard(name, path, desc) {
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: [W],
    rows: [new TableRow({ children: [new TableCell({
      borders: { top: nb.top, bottom: nb.bottom, right: nb.right, left: { style: BorderStyle.SINGLE, size: 14, color: ORANGE } },
      width: { size: W, type: WidthType.DXA },
      shading: { fill: BG, type: ShadingType.CLEAR },
      margins: { top: 90, bottom: 90, left: 180, right: 160 },
      children: [
        new Paragraph({ spacing: { after: 30 }, children: [
          new TextRun({ text: name, bold: true, color: DARK, size: 18, font: 'Arial' }),
          new TextRun({ text: '   ● Publicado', color: GREEN, size: 14, font: 'Arial' }),
        ]}),
        new Paragraph({ spacing: { after: 50 }, children: [new TextRun({ text: path, color: ORANGE, size: 14, font: 'Courier New' })] }),
        new Paragraph({ children: [new TextRun({ text: desc, color: '6B7280', size: 15, font: 'Arial' })] }),
      ]
    })]
  })]
  })
}

function obsBox(title, text) {
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: [W],
    rows: [new TableRow({ children: [new TableCell({
      borders: cb(AMBER_BORDER), width: { size: W, type: WidthType.DXA },
      shading: { fill: 'FFF4EF', type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 160, right: 160 },
      children: [
        new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: title.toUpperCase(), bold: true, color: ORANGE, size: 14, font: 'Arial' })] }),
        new Paragraph({ children: [new TextRun({ text, color: '5A3020', size: 15, font: 'Courier New' })] }),
      ]
    })]
  })]
  })
}

function flowLine(text, indent) {
  return new Paragraph({
    spacing: { before: 50, after: 50 },
    indent: { left: indent ? 560 : 280 },
    children: [
      new TextRun({ text: '▸  ', color: ORANGE, size: 16, font: 'Arial' }),
      new TextRun({ text, color: '3A3D4E', size: 16, font: 'Arial' }),
    ]
  })
}

function pendingItem(text, done) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: BORDER, space: 4 } },
    numbering: { reference: 'bullets', level: 0 },
    children: [new TextRun({ text, color: done ? '9CA3AF' : '3A3D4E', size: 16, font: 'Arial', strike: !!done })]
  })
}

function pb() {
  return new Paragraph({ children: [new PageBreak()] })
}

export async function exportDocx(doc) {
  const children = []

  // Cover
  children.push(
    new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: 'DOCUMENTAÇÃO TÉCNICA', bold: true, color: ORANGE, size: 18, font: 'Arial' })] }),
    new Paragraph({ spacing: { after: 50 }, children: [new TextRun({ text: doc.meta.project, bold: true, color: DARK, size: 56, font: 'Arial' })] }),
    new Paragraph({ spacing: { after: 180 }, children: [new TextRun({ text: 'Configurações & Integrações Rvops', bold: true, color: ORANGE, size: 36, font: 'Arial' })] }),
    new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: ORANGE, space: 1 } }, spacing: { after: 180 }, children: [new TextRun({ text: '' })] }),
    new Paragraph({ spacing: { after: 30 }, children: [
      new TextRun({ text: 'Projeto: ', bold: true, color: '6B7280', size: 16, font: 'Arial' }),
      new TextRun({ text: doc.meta.project + '   ', color: DARK, size: 16, font: 'Arial' }),
      new TextRun({ text: 'Plataforma: ', bold: true, color: '6B7280', size: 16, font: 'Arial' }),
      new TextRun({ text: doc.meta.platform + '   ', color: DARK, size: 16, font: 'Arial' }),
      new TextRun({ text: 'Responsável: ', bold: true, color: '6B7280', size: 16, font: 'Arial' }),
      new TextRun({ text: doc.meta.responsible + '   ', color: DARK, size: 16, font: 'Arial' }),
      new TextRun({ text: 'Data: ', bold: true, color: '6B7280', size: 16, font: 'Arial' }),
      new TextRun({ text: doc.meta.date, color: DARK, size: 16, font: 'Arial' }),
    ]}),
    pb(),
  )

  // Sections
  for (const section of doc.sections) {
    children.push(sectionHead(section.num, section.title), sp(120))

    for (const sub of section.subsections) {
      children.push(subTitle(sub.title))

      if (sub.cards) {
        const pairs = sub.cards.filter(c => !c.full)
        if (pairs.length >= 2) {
          for (let i = 0; i < pairs.length; i += 2) {
            const p = pairs.slice(i, i + 2)
            children.push(infoCardRow(p.map(c => [c.label, c.value])), sp(40))
          }
        }
        const fulls = sub.cards.filter(c => c.full)
        for (const c of fulls) { children.push(infoCard(c.label, c.value, c.mono), sp(40)) }
        if (pairs.length === 1) { children.push(infoCard(pairs[0].label, pairs[0].value, pairs[0].mono), sp(40)) }
      }

      if (sub.table) {
        children.push(dataTable(sub.table.headers, sub.table.rows), sp(40))
      }

      if (sub.flow) {
        for (const step of sub.flow) {
          children.push(flowLine(step.text, step.indent))
        }
        children.push(sp(60))
      }

      if (sub.workflows) {
        for (const w of sub.workflows) {
          children.push(workflowCard(w.name, w.path, w.desc), sp(50))
        }
      }

      if (sub.pending) {
        for (const p of sub.pending) {
          const text = typeof p === 'object' ? p.text : p
          const done = typeof p === 'object' ? !!p.done : false
          children.push(pendingItem(text, done))
        }
        children.push(sp(60))
      }

      if (sub.obs) {
        for (const o of sub.obs) {
          children.push(obsBox(o.title, o.text), sp(50))
        }
      }

      children.push(sp(80))
    }

    children.push(pb())
  }

  const document = new Document({
    numbering: {
      config: [{
        reference: 'bullets',
        levels: [{ level: 0, format: LevelFormat.BULLET, text: '□', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 360, hanging: 360 } } } }]
      }]
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 720, right: 720, bottom: 720, left: 720 }
        }
      },
      children,
    }]
  })

  const blob = await Packer.toBlob(document)
  saveAs(blob, `Maria_Pia_Casa_Documentacao_Tecnica.docx`)
}

export function exportPDF() {
  window.print()
}
