import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { reportResource } from './reportResource';

(pdfMake as any).vfs = pdfFonts.vfs;

type Product = {
    folio_interno: string;
    fecha: string;
    folio_municipio: string;
    vendedor: string;
    saldo_vendido: number;
}

const generatePDF = (
    products: Product[],
    total: string,
    date: string,
    dateRange: string = "",
    reportName: string = "reporte_ventas_saldo.pdf"
) => {

    const tableBody = [
        [
            { text: "Folio de venta", style: "tableHeader" },
            { text: "Fecha de venta", style: "tableHeader" },
            { text: "Folio de pago", style: "tableHeader" },
            { text: "Vendedor", style: "tableHeader" },
            { text: "Saldo vendido", style: "tableHeader" },
        ],
        ...products.map((product) => [
            { text: product.folio_interno, style: "tableBody" },
            { text: product.fecha, style: "tableBody" },
            { text: product.folio_municipio, style: "tableBody" },
            { text: product.vendedor, style: "tableBody" },
            { text: `$${product.saldo_vendido.toLocaleString('en-US', {minimumFractionDigits: 2})}`, style: "tableBody" },
        ]),
    ];

    const content: any[] = [];

    const headerStack = [
        { text: `Reporte de ventas de saldo`, style: "header" },
        { text: `Fecha de impresión de reporte: ${date}`, style: "subheader" },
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
            widths: ["*", "*", "*", "*", "*"],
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
                    { text: `Total ventas: ${total}`, style: "total" },
                ],
                alignment: "right",
                margin: [0, 10, 0, 10],
            },
        ],
    });

    const styles = {
        header: {
            fontSize: 12,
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
            fontSize: 9,
            alignment: "center",
        },
    };

    const docDefinition: any = {
        content,
        styles,
        pageMargins: [40, 100, 40, 60],
        header: function (currentPage: any, pageCount: any) {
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
        footer: function (currentPage: any, pageCount: any) {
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
