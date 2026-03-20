import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { reportResource } from './reportResource';

(pdfMake as any).vfs = pdfFonts.vfs;

type Product = {
    fecha_corte: string;
    hora_corte: string;
    alias: string;
    corte: number;
    total: number;
    totalTickets: number;
}


const generatePDF = (
    products: Product[],
    total: string,
    totalCortes: number,
    date: string,
    dateRange: string = "",
    reportName: string = "reporte_parquimetros.pdf"
  ) => {

    const tableBody = [

        [
          { text: "Fecha del corte", style: "tableHeader", border: [true, true, true, true] },
          // { text: "Hora corte", style: "tableHeader", border: [true, true, true, true] },
          { text: "Parquímetro", style: "tableHeader", border: [true, true, true, true] },
          { text: "No. de corte", style: "tableHeader", border: [true, true, true, true] },
          { text: "Total tickets", style: "tableHeader", border: [true, true, true, true] },
          { text: "Total", style: "tableHeader", border: [true, true, true, true] },
        ],

        ...products.map((product) => [
          { text: product.fecha_corte, style: "tableBody", border: [true, true, true, true] },
          // { text: product.hora_corte, style: "tableBody", border: [true, true, true, true] },
          { text: product.alias, style: "tableBody", border: [true, true, true, true] },
          { text: product.corte.toString(), style: "tableBody", border: [true, true, true, true] },
          { text: product.totalTickets.toString(), style: "tableBody", border: [true, true, true, true] },
          { text: `$ ${product.total}`, style: "tableBody", border: [true, true, true, true] },
        ]),
      ];

    const content: any[] = [];


    const headerStack = [
      { text: `Reporte de corte de parquímetros`, style: "header" },
      { text: `Fecha de impresión: ${date}`, style: "subheader" },
    ];

    if (dateRange) {
      headerStack.push({ text: `Rango de fechas: ${dateRange}`, style: "subheader" });
    }

    content.push({
      columns: [
        {
          stack: headerStack,
          alignment: "",
        },
      ],
    });

    content.push({ text: "\n" });

    content.push({
    table: {
        headerRows: 1,
        widths: ["*", "*", "*","*","*"],
        body: tableBody,
    },
    layout: "lightHorizontalLines",
    margin: [0, 10, 0, 10],
    });

    content.push({
        columns: [
          { text: "", width: "*" },
          {
            stack: [
              { text: `Total: ${total}`, style: "total" },
              { text: `Total cortes: ${totalCortes}`, style: "total" },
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

    pdfMake.createPdf(docDefinition).download(reportName);
  };

export default generatePDF;