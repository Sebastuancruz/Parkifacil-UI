import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { reportResource } from './reportResource';

(pdfMake as any).vfs = pdfFonts.vfs;

type Importe = {
    fecha: any,
    id: number,
    importe: number,
    status: boolean,
    tickets: number
};

type DetailCashCut = {
    alias: string;
    fecha_corte: string;
    inicio: string;
    fin: string;
    importes: Importe[];
    total: number;
}

const generateDetailedPDF = (
  details: any[],
  total: string,
  totalCortes: number,
  date: string
) => {
  const content: any[] = [];

  content.push({
    text: `Reporte Detallado de Cortes`,
    style: "header",
    alignment: "center",
  });

  content.push({
    text: `Fecha de impresión de reporte: ${date}`,
    style: "subheader",
    alignment: "center",
    margin: [0, 0, 0, 20],
  });

  details.forEach((detail) => {
    content.push({
      text: `Parquímetro: ${detail.alias}`,
      style: "sectionHeader",
      margin: [0, 10, 0, 5],
    });

    // content.push({
    //   text: `Fecha del registro del corte: ${detail.inicio}`,
    //   style: "subheader",
    //   margin: [0, 0, 0, 5],
    // });

    // content.push({
    //   text: `Inicio: ${detail.inicio} - Fin: ${detail.fin}`,
    //   style: "subheader",
    //   margin: [0, 0, 0, 10],
    // });

    const tableBody = [
      [
        { text: "Fecha de corte", style: "tableHeader" },
        { text: "No. de tickets", style: "tableHeader" },
        { text: "Importe", style: "tableHeader" },
      ],
      ...detail.importes.map((importe) => [
        { text:importe.fecha, style: "tableBody" },
        { text: importe.tickets, style: "tableBody" },
        { text: `$${importe.importe.toFixed(2)}`, style: "tableBody" },
      ]),
    ];

    const totalTickets = detail.importes.reduce((sum, item) => sum + item.tickets, 0);
    const totalImporte = detail.importes.reduce((sum, item) => sum + item.importe, 0);

    tableBody.push([
      { text: "Totales", style: "tableHeader" },
      { text: totalTickets.toString(), style: "tableBody" },
      { text: `$${totalImporte.toFixed(2)}`, style: "tableBody" },
    ]);

    content.push({
      table: {
        headerRows: 1,
        widths: ["*", "*", "*"],
        body: tableBody,
      },
      layout: "lightHorizontalLines",
      margin: [0, 0, 0, 20],
    });
  });

  content.push({
    columns: [
      { text: "", width: "*" },
      {
        stack: [
          { text: `Total General: ${total}`, style: "total" },
          { text: `Total de Cortes: ${totalCortes}`, style: "total" },
        ],
        alignment: "right",
        margin: [0, 10, 0, 10],
      },
    ],
  });

  const styles = {
    header: {
      fontSize: 11,
      bold: true,
    },
    subheader: {
      fontSize: 11,
      margin: [0, 5, 0, 5],
    },
    total: {
      fontSize: 12,
      bold: true,
    },
    tableHeader: {
      bold: true,
      fontSize: 12,
      color: "black",
      alignment: "center",
    },
    tableBody: {
      fontSize: 9,
      alignment: "center",
    },
  };

  const docDefinition: any = {
    content,
    styles,
    pageMargins: [40, 100, 40, 60], 
      header: function (currentPage, pageCount) {
      
        
        return {

          stack: [
            {
              image: reportResource.header,
              width: 380,
              alignment: "center",
              margin: [0, 5, 0, 0], 
            },
          ],
          margin: [0, 20, 0, 0], 
        };
      },
      footer: function (currentPage, pageCount) {
        return {
          stack: [
            {
              image: reportResource.footer,
              width: 700,
              alignment: "center",
              margin: [0, 0, 0, 10],
            },
          ],
          margin: [0, 0, 0, 10],
        };
      },
  };

  pdfMake.createPdf(docDefinition).open();
};


export default generateDetailedPDF;
