import { ApiBackend } from "@/clients/Axios";
import { RequestQuote } from "@/interfaces/RequesQuote";
import { ResponseAPI } from "@/interfaces/ResponseAPI";
import { PagedResponse } from "@/interfaces/PagedResponse";
import { SupplierSummary } from "@/interfaces/supplier";

const REQUEST_URL = 'api/Request';
const PURCHASE_URL = 'api/Purchase';
const SUPPLIER_URL = 'api/Supplier';

export const requestQuoteService = {
    // Obtener todas las solicitudes
    getAll: async (
        status?: string,
        searchTerm?: string,
        orderBy?: string,
        purchaseId?: number | string,
        pageNumber: number = 1,
        pageSize: number = 10
    ): Promise<ResponseAPI<PagedResponse<RequestQuote>>> => {
        const response = await ApiBackend.get<ResponseAPI<PagedResponse<RequestQuote>>>(REQUEST_URL, {
            params: { status, searchTerm, orderBy, purchaseId, pageNumber, pageSize }
        });
        return response.data;
    },

    // Obtener una solicitud por ID
    getById: async (id: number): Promise<ResponseAPI<RequestQuote>> => {
        const response = await ApiBackend.get<ResponseAPI<RequestQuote>>(`${REQUEST_URL}/${id}`);
        return response.data;
    },

    // Descargar PDF
    downloadPdf: async (requestQuoteId: number): Promise<Blob> => {
        const response = await ApiBackend.get(`${REQUEST_URL}/${requestQuoteId}/pdf`, {
            responseType: "blob",
            headers: { Accept: "application/pdf" },
        });
        return response.data as Blob;
    },

    /**
     * VINCULACIÓN: Llama al endpoint en PurchaseController
     * POST api/Purchase/{purchaseId}/add-suppliers
     */
    addSuppliersToPurchase: async (purchaseId: number, supplierIds: number[]): Promise<ResponseAPI<string>> => {
        const response = await ApiBackend.post<ResponseAPI<string>>(
            `${PURCHASE_URL}/${purchaseId}/add-suppliers`, 
            supplierIds
        );
        return response.data;
    },

    

    /**
     * Elimina un proveedor específico de la solicitud
     * DELETE api/Purchase/{purchaseId}/remove-supplier/{supplierId}
     */
    removeSupplierFromPurchase: async (purchaseId: number, supplierId: number): Promise<ResponseAPI<string>> => {
        const response = await ApiBackend.delete<ResponseAPI<string>>(
            `${PURCHASE_URL}/${purchaseId}/remove-supplier/${supplierId}`
        );
        return response.data;
    },

    /**
     * Envía el PDF de la solicitud de cotización por correo a un proveedor.
     * POST api/Request/{requestQuoteId}/send-to-supplier/{supplierId}
     */
    sendQuoteToSupplier: async (requestQuoteId: number, supplierId: number): Promise<ResponseAPI<string>> => {
        const response = await ApiBackend.post<ResponseAPI<string>>(
            `${REQUEST_URL}/${requestQuoteId}/send-to-supplier/${supplierId}`
        );
        return response.data;
    }
};

export const supplierService = {
    /**
     * LISTADO PARA MODAL: Llama al SupplierController
     * GET api/Supplier
     */
    getAvailable: async (search?: string): Promise<ResponseAPI<PagedResponse<SupplierSummary>>> => {
        const response = await ApiBackend.get<ResponseAPI<PagedResponse<SupplierSummary>>>(SUPPLIER_URL, {
            params: { 
                search, 
                isActive: true, 
                pageSize: 50 // Traemos una lista generosa para el selector
            }
        });
        return response.data;
    }
};