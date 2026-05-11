import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { reportResource } from './reportResource';

(pdfMake as any).vfs = pdfFonts.vfs;

type OperationalCut = {
  id?: number;
  alias?: string;
  zona?: string;
  estado?: string;
  fechaCorte?: Date | string;
  totalIngresos?: number;
  cantidad?: number;
  diferencia?: number;
};

type OperationalFilters = {
  fechaInicio?: Date | string;
  fechaFin?: Date | string;
};

const formatDate = (value?: Date | string): string => {
  if (!value) {
    return '-';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const formatCurrency = (value?: number): string => {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
};

const generateOperationalPDF = (
  cuts: OperationalCut[],
  filters: OperationalFilters,
  reportName = `reporte-operativo-${new Date().toISOString().split('T')[0]}.pdf`
): void => {
  const safeCuts = Array.isArray(cuts) ? cuts : [];
  const totalIngresos = safeCuts.reduce((sum, cut) => sum + Number(cut?.totalIngresos ?? 0), 0);

  const rows = [
    [
      { text: 'ID', style: 'tableHeader' },
      { text: 'Fecha', style: 'tableHeader' },
      { text: 'Parquimetro', style: 'tableHeader' },
      { text: 'Ingresos', style: 'tableHeader' },
      { text: 'Tickets', style: 'tableHeader' },
      { text: 'Estado', style: 'tableHeader' },
    ],
    ...safeCuts.map((cut) => [
      { text: `${Number(cut?.id ?? 0) || '-'}`, style: 'tableBody' },
      { text: formatDate(cut?.fechaCorte), style: 'tableBody' },
      { text: `${cut?.alias ?? '-'}`, style: 'tableBody' },
      { text: formatCurrency(cut?.totalIngresos), style: 'tableBody' },
      { text: `${Number(cut?.cantidad ?? 0)}`, style: 'tableBody' },
      { text: `${cut?.estado ?? '-'}`.toLowerCase(), style: 'tableBody' },
    ]),
  ];

  const hasRange = !!filters?.fechaInicio || !!filters?.fechaFin;
  const dateRange = hasRange
    ? `Periodo: ${formatDate(filters?.fechaInicio)} a ${formatDate(filters?.fechaFin)}`
    : '';
  const printDate = formatDate(new Date());

  const docDefinition: any = {
    pageOrientation: 'portrait',
    pageMargins: [34, 72, 34, 40],
    content: [
      { text: 'Reporte operativo', style: 'header' },
      { text: `Generado: ${printDate}`, style: 'subheader' },
      ...(dateRange ? [{ text: dateRange, style: 'subheader' }] : []),
      { text: `Cortes: ${safeCuts.length} | Ingresos: ${formatCurrency(totalIngresos)}`, style: 'summary' },
      {
        table: {
          headerRows: 1,
          widths: [48, 68, '*', 96, 58, 70],
          body: rows,
        },
        layout: {
          hLineColor: () => '#cfcfcf',
          vLineColor: () => '#ffffff',
          hLineWidth: (i: number) => (i === 1 ? 1.2 : 0.8),
          vLineWidth: () => 0,
          paddingLeft: () => 4,
          paddingRight: () => 4,
          paddingTop: () => 3,
          paddingBottom: () => 3,
        },
        margin: [0, 12, 0, 0],
      },
    ],
    styles: {
      header: {
        fontSize: 28,
        bold: true,
        margin: [0, 4, 0, 8],
      },
      subheader: {
        fontSize: 10,
        margin: [0, 0, 0, 2],
      },
      summary: {
        fontSize: 13,
        bold: true,
        margin: [0, 8, 0, 10],
      },
      tableHeader: {
        bold: true,
        fontSize: 10,
        color: '#222222',
        fillColor: '#f8f8f8',
        alignment: 'left',
      },
      tableBody: {
        fontSize: 9,
        color: '#222222',
        alignment: 'left',
      },
    },
    header: (currentPage: number) => ({
      stack: [
        {
          image: reportResource.header,
          width: 532,
          alignment: 'center',
          margin: [0, 16, 0, 0],
        },
      ],
      margin: [0, 0, 0, 0],
    }),
    footer: (currentPage: number, pageCount: number) => ({
      columns: [
        { text: '', width: '*' },
        {
          text: `${currentPage}/${pageCount}`,
          alignment: 'right',
          fontSize: 8,
          color: '#666666',
          margin: [0, 0, 20, 0],
        },
      ],
      margin: [0, 0, 0, 10],
    }),
  };

  pdfMake.createPdf(docDefinition).download(reportName);
};

export default generateOperationalPDF;
