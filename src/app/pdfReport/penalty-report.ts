import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import {reportResource} from './reportResource';

(pdfMake as any).vfs = pdfFonts.vfs;

const generatePDF = (
  products: any[],
  total: string,
  totalMultas: number,
  date: string,
  paymentReport: boolean = false,
  fileName: string
) => {

  const tableBody = [
    [
      { text: "No.", style: "tableHeader" },
      { text: paymentReport?"Fecha de pago":"Fecha", style: "tableHeader" },
      ...(paymentReport ? [] : [{ text: "Hora", style: "tableHeader" }]),
      ...(paymentReport ? [{ text: "Fecha de multa", style: "tableHeader" }] : []),
      { text: "Folio multa", style: "tableHeader" },
      { text: "Vehículo", style: "tableHeader" },
      { text: "Tipo multa", style: "tableHeader" },
      { text: "Estatus", style: "tableHeader" },
      { text: "Nombre agente", style: "tableHeader" },
      { text: "Monto", style: "tableHeader" }
    ],
    ...products.map((product) => [
      { text: products.indexOf(product) + 1, style: "tableBody" },
      { text: paymentReport?new Date(product.fechaPago).toLocaleDateString("es-CL"): product.fechaCandado, style: "tableBody" },
      ...(paymentReport ? [] : [{ text: product.horaCandado, style: "tableBody" }]),
      ...(paymentReport ? [{text: product.fechaCandado, style: "tableBody" }] : []),
      { text: product.folio_multa, style: "tableBody" },
      { text: `${product.marca} ${product.color}`, style: "tableBody" },
      { text: product.multa, style: "tableBody" },
      { text: product.status, style: "tableBody" },
      { text: product.agente.nombre, style: "tableBody" },
      { text: `$ ${product.monto}`, style: "tableBody" }
    ]),
  ];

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
      fontSize: 11,
      color: "black",
      alignment: "center",
    },
    tableBody: {
      fontSize: 8,
      alignment: "center",
    },
  };

    const content: any[] = [

      {
        text: "",
        margin: [10, 30, 10, 0], 
      },
      {
        columns: [
          {
            stack: [
              { text: paymentReport? `Reporte de pago de Multas`:`Reporte General de Multas`, style: "header" },
              { text: `Fecha de impresión: ${date}`, style: "subheader" },
            ],
          },
        ],
      },
      { text: "\n" },
      {
        table: {
          headerRows: 1,
          widths: paymentReport
            ? [15, 45, 45, 45 ,50, 50, 50, 60, 50]
            : [15, 50, 50, 50, 50, 50, 50, 50, 50], 
          body: tableBody,
        },
        layout: "lightHorizontalLines",
        margin: [10, 10, 10, 10],
      },
      {
        columns: [
          { text: "", width: "*" },
          {
            stack: [
              { text: `Total de multas: ${totalMultas}`, style: "total" },
              { text: `Total de ingresos multas: ${total}`, style: "total" },
            ],
            alignment: "right",
            margin: [0, 10, 0, 10],
          },
        ],
      },
  ];

  const docDefinition: any = {
      content,
      styles,
      pageMargins: [20, 100, 40, 60], 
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

  pdfMake.createPdf(docDefinition).download(fileName);
};

export default generatePDF;