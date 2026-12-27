import ExcelJS from 'exceljs';
import type {
  Collection,
  CustomerRecord,
  Product,
  VisitorEnquiry,
} from '../types/brand';

/**
 * Neutralizes spreadsheet formula injection (CWE-1236).
 * Any cell beginning with =, +, -, @, tab, or carriage return is prefixed with an apostrophe.
 */
export function sanitizeSpreadsheetCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  const text = String(value).replace(/\r?\n/g, ' ');
  const trimmedStart = text.trimStart();
  if (
    trimmedStart.startsWith('=') ||
    trimmedStart.startsWith('+') ||
    trimmedStart.startsWith('-') ||
    trimmedStart.startsWith('@') ||
    text.startsWith('\t') ||
    text.startsWith('\r')
  ) {
    return `'${text}`;
  }
  return text;
}

function escapeCsvCell(value: unknown): string {
  const safe = sanitizeSpreadsheetCell(value).replace(/"/g, '""');
  return `"${safe}"`;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function dateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function styleHeaderRow(sheet: ExcelJS.Worksheet): void {
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  header.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1B1B19' },
  };
  header.alignment = { vertical: 'middle', horizontal: 'left' };
  header.height = 24;
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

function appendCustomersSheet(workbook: ExcelJS.Workbook, customers: CustomerRecord[]): void {
  const sheet = workbook.addWorksheet('Registered Customers');
  sheet.columns = [
    { header: 'Customer ID', key: 'id', width: 28 },
    { header: 'Email', key: 'email', width: 32 },
    { header: 'Name', key: 'fullName', width: 24 },
    { header: 'Account Status', key: 'status', width: 22 },
    { header: 'Registered Date', key: 'createdAt', width: 22 },
    { header: 'Last Login', key: 'lastLoginAt', width: 22 },
  ];
  styleHeaderRow(sheet);
  customers.forEach((c) => {
    sheet.addRow({
      id: sanitizeSpreadsheetCell(c.id),
      email: sanitizeSpreadsheetCell(c.email),
      fullName: sanitizeSpreadsheetCell(c.fullName ?? ''),
      status: sanitizeSpreadsheetCell(c.status),
      createdAt: sanitizeSpreadsheetCell(c.createdAt),
      lastLoginAt: sanitizeSpreadsheetCell(c.lastLoginAt ?? 'Never'),
    });
  });
}

function appendEnquiriesSheet(workbook: ExcelJS.Workbook, enquiries: VisitorEnquiry[]): void {
  const sheet = workbook.addWorksheet('Customer Enquiries');
  sheet.columns = [
    { header: 'Reference', key: 'reference', width: 22 },
    { header: 'Submitted Date', key: 'createdAt', width: 22 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Mobile Number', key: 'mobile', width: 18 },
    { header: 'Email', key: 'email', width: 28 },
    { header: 'Name', key: 'name', width: 22 },
    { header: 'City', key: 'city', width: 18 },
    { header: 'Enquiry Type', key: 'enquiryType', width: 22 },
    { header: 'Product Reference', key: 'productRef', width: 24 },
    { header: 'Subject', key: 'subject', width: 28 },
    { header: 'Message', key: 'message', width: 46 },
    { header: 'Internal Notes Count', key: 'notesCount', width: 18 },
  ];
  styleHeaderRow(sheet);
  enquiries.forEach((e) => {
    sheet.addRow({
      reference: sanitizeSpreadsheetCell(e.reference ?? e.id),
      createdAt: sanitizeSpreadsheetCell(e.createdAt),
      status: sanitizeSpreadsheetCell(e.status),
      mobile: sanitizeSpreadsheetCell(e.mobile),
      email: sanitizeSpreadsheetCell(e.email ?? ''),
      name: sanitizeSpreadsheetCell(e.name),
      city: sanitizeSpreadsheetCell(e.city),
      enquiryType: sanitizeSpreadsheetCell(e.enquiryType),
      productRef: sanitizeSpreadsheetCell(e.productRef ?? ''),
      subject: sanitizeSpreadsheetCell(e.subject),
      message: sanitizeSpreadsheetCell(e.message),
      notesCount: e.internalNotes?.length ?? 0,
    });
  });

  const itemsSheet = workbook.addWorksheet('Enquiry Items');
  itemsSheet.columns = [
    { header: 'Enquiry Reference', key: 'enquiryRef', width: 22 },
    { header: 'Product ID', key: 'productId', width: 24 },
    { header: 'Product Name', key: 'productName', width: 32 },
    { header: 'SKU', key: 'sku', width: 18 },
  ];
  styleHeaderRow(itemsSheet);
  enquiries.forEach((e) => {
    (e.items ?? []).forEach((it) => {
      itemsSheet.addRow({
        enquiryRef: sanitizeSpreadsheetCell(e.reference ?? e.id),
        productId: sanitizeSpreadsheetCell(it.productId ?? ''),
        productName: sanitizeSpreadsheetCell(it.productName),
        sku: sanitizeSpreadsheetCell(it.sku ?? ''),
      });
    });
  });
}

function appendProductsSheet(
  workbook: ExcelJS.Workbook,
  products: Product[],
  collections: Collection[]
): void {
  const colMap = new Map(collections.map((c) => [c.id, c.name]));
  const sheet = workbook.addWorksheet('Products');
  sheet.columns = [
    { header: 'Product ID', key: 'id', width: 24 },
    { header: 'Title', key: 'name', width: 32 },
    { header: 'Slug', key: 'slug', width: 28 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'Assigned Collections', key: 'collections', width: 28 },
    { header: 'Visibility Status', key: 'visibility', width: 16 },
    { header: 'Display Order', key: 'displayOrder', width: 14 },
    { header: 'Sizes', key: 'sizes', width: 22 },
    { header: 'Colours', key: 'colours', width: 24 },
    { header: 'Image Count', key: 'imageCount', width: 14 },
    { header: 'Description', key: 'description', width: 44 },
  ];
  styleHeaderRow(sheet);
  products.forEach((p, idx) => {
    sheet.addRow({
      id: sanitizeSpreadsheetCell(p.id),
      name: sanitizeSpreadsheetCell(p.name),
      slug: sanitizeSpreadsheetCell(p.slug),
      category: sanitizeSpreadsheetCell(p.category),
      collections: sanitizeSpreadsheetCell(
        p.collectionIds.map((cid) => colMap.get(cid) ?? cid).join(', ')
      ),
      visibility: p.published ? 'active' : 'hidden',
      displayOrder: p.displayOrder ?? idx + 1,
      sizes: sanitizeSpreadsheetCell(p.sizes.join(', ')),
      colours: sanitizeSpreadsheetCell(p.colours.map((c) => c.name).join(', ')),
      imageCount: p.images.length,
      description: sanitizeSpreadsheetCell(p.description ?? ''),
    });
  });
}

function appendCollectionsSheet(
  workbook: ExcelJS.Workbook,
  collections: Collection[],
  products: Product[]
): void {
  const sheet = workbook.addWorksheet('Collections');
  sheet.columns = [
    { header: 'Collection ID', key: 'id', width: 24 },
    { header: 'Name', key: 'name', width: 26 },
    { header: 'Slug', key: 'slug', width: 24 },
    { header: 'Visibility', key: 'visible', width: 14 },
    { header: 'Display Order', key: 'displayOrder', width: 14 },
    { header: 'Assigned Products', key: 'productCount', width: 18 },
    { header: 'Short Description', key: 'shortDescription', width: 42 },
    { header: 'Editorial Story', key: 'editorialStory', width: 48 },
  ];
  styleHeaderRow(sheet);
  collections.forEach((c, idx) => {
    const count = products.filter(
      (p) => p.collectionIds.includes(c.id) || p.category.toLowerCase() === c.name.toLowerCase()
    ).length;
    sheet.addRow({
      id: sanitizeSpreadsheetCell(c.id),
      name: sanitizeSpreadsheetCell(c.name),
      slug: sanitizeSpreadsheetCell(c.slug),
      visible: c.visible ? 'active' : 'hidden',
      displayOrder: c.displayOrder ?? c.sortOrder ?? idx + 1,
      productCount: count,
      shortDescription: sanitizeSpreadsheetCell(c.shortDescription),
      editorialStory: sanitizeSpreadsheetCell(c.editorialStory),
    });
  });
}

async function saveWorkbook(workbook: ExcelJS.Workbook, filename: string): Promise<void> {
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  downloadBlob(blob, filename);
}

export async function exportCustomersAndEnquiriesXlsx(
  customers: CustomerRecord[],
  enquiries: VisitorEnquiry[]
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "JOG – John O' Groats Admin";
  workbook.created = new Date();
  appendCustomersSheet(workbook, customers);
  appendEnquiriesSheet(workbook, enquiries);
  await saveWorkbook(workbook, `jog-customers-and-enquiries-${dateStamp()}.xlsx`);
}

export async function exportCustomersXlsx(customers: CustomerRecord[]): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "JOG – John O' Groats Admin";
  workbook.created = new Date();
  appendCustomersSheet(workbook, customers);
  await saveWorkbook(workbook, `jog-registered-customers-${dateStamp()}.xlsx`);
}

export async function exportEnquiriesXlsx(enquiries: VisitorEnquiry[]): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "JOG – John O' Groats Admin";
  workbook.created = new Date();
  appendEnquiriesSheet(workbook, enquiries);
  await saveWorkbook(workbook, `jog-customer-enquiries-${dateStamp()}.xlsx`);
}

export async function exportProductsXlsx(
  products: Product[],
  collections: Collection[]
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "JOG – John O' Groats Admin";
  workbook.created = new Date();
  appendProductsSheet(workbook, products, collections);
  await saveWorkbook(workbook, `jog-products-${dateStamp()}.xlsx`);
}

export async function exportCollectionsXlsx(
  collections: Collection[],
  products: Product[]
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "JOG – John O' Groats Admin";
  workbook.created = new Date();
  appendCollectionsSheet(workbook, collections, products);
  await saveWorkbook(workbook, `jog-collections-${dateStamp()}.xlsx`);
}

export function exportCustomersCsv(customers: CustomerRecord[]): void {
  const headers = [
    'Customer ID',
    'Email',
    'Name',
    'Account Status',
    'Registered Date',
    'Last Login',
  ];
  const rows = customers.map((c) => [
    c.id,
    c.email,
    c.fullName ?? '',
    c.status,
    c.createdAt,
    c.lastLoginAt ?? 'Never',
  ]);
  const csv = [headers, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
  downloadBlob(
    new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
    `jog-registered-customers-${dateStamp()}.csv`
  );
}

export function exportSafeEnquiriesCsv(enquiries: VisitorEnquiry[]): void {
  const headers = [
    'Reference',
    'Submitted Date',
    'Status',
    'Mobile Number',
    'Email',
    'Name',
    'City',
    'Enquiry Type',
    'Product Reference',
    'Subject',
    'Message',
  ];
  const rows = enquiries.map((e) => [
    e.reference ?? e.id,
    e.createdAt,
    e.status,
    e.mobile,
    e.email ?? '',
    e.name,
    e.city,
    e.enquiryType,
    e.productRef ?? '',
    e.subject,
    e.message,
  ]);
  const csv = [headers, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
  downloadBlob(
    new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
    `jog-customer-enquiries-${dateStamp()}.csv`
  );
}
