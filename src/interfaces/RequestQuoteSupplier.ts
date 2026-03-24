// src/interfaces/RequestQuoteSupplier.ts

export interface RequestQuoteSupplier {
    sentAt: string;
    requestQuoteId: number;
    supplierId: number;
    supplierName: string;
    supplierRut: string;
    supplierEmail: string;
}