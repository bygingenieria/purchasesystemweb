"use client"

import { useState } from "react"
import { 
  FileText, 
  Loader2, 
  Download, 
  Calendar, 
  Users, 
  AlertCircle, 
  UserPlus, 
  Send,
  Trash2,
  CheckCircle2
} from "lucide-react"
import { RequestQuote } from "@/interfaces/RequesQuote"
import { requestQuoteService } from "@/services/RequestQuoteServices"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AddSupplierModal } from "../purchase/AddSupplierModal"
import { RequestQuoteSupplier } from "@/interfaces/RequestQuoteSupplier"
import { cn } from "@/lib/utils" // 👇 AQUÍ ESTÁ LA IMPORTACIÓN FALTANTE

interface Props {
  data: RequestQuote | null;
}

export default function RequestQuoteTab({ data }: Props) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Estado para manejar qué proveedor se está enviando
  const [sendingToSupplierId, setSendingToSupplierId] = useState<number | null>(null);

  const formatDateSafe = (dateValue: any) => {
    if (!dateValue || dateValue.startsWith("0001")) return "Pendiente de envío";
    const date = new Date(dateValue);
    return isNaN(date.getTime()) ? "Fecha no disponible" : date.toLocaleDateString('es-CL');
  };

  if (!data) return (
    <div className="bg-white p-12 rounded-3xl border border-[#F2F2F2] flex flex-col items-center justify-center text-slate-500 animate-in fade-in">
      <AlertCircle className="h-12 w-12 mb-4 text-slate-300" />
      <p className="text-lg font-medium">No se ha generado una solicitud de cotización formal aún.</p>
    </div>
  )

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    try {
      const blob = await requestQuoteService.downloadPdf(data.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Solicitud_${data.number}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error al descargar:", error);
      alert("Error al generar el PDF.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleConfirmSuppliers = async (selectedIds: number[]) => {
    try {
      const response = await requestQuoteService.addSuppliersToPurchase(data.purchaseId, selectedIds);
      if (response.success) {
        window.location.reload(); 
      } else {
        alert(response.message);
      }
    } catch (error: any) {
      const serverMessage = error.response?.data?.message || "Error al procesar la solicitud";
      alert(serverMessage);
    }
  };

  const handleRemoveSupplier = async (supplierId: number, supplierName: string) => {
    if (!confirm(`¿Seguro que deseas eliminar a ${supplierName} de esta solicitud?`)) return;
    
    try {
      const response = await requestQuoteService.removeSupplierFromPurchase(data.purchaseId, supplierId);
      if (response.success) {
         window.location.reload(); 
      } else {
         alert(response.message);
      }
    } catch (error) {
      alert("Error al eliminar el proveedor");
    }
  };

  // FUNCIÓN DE ENVÍO DE CORREO REAL
  const handleSendEmail = async (supplierId: number, supplierName: string) => {
     setSendingToSupplierId(supplierId);
     try {
         const response = await requestQuoteService.sendQuoteToSupplier(data.id, supplierId);
         if (response.success) {
             alert(`Correo enviado exitosamente a ${supplierName}`);
             window.location.reload(); // Recargar para ver el estado actualizado
         } else {
             alert(`Error al enviar: ${response.message}`);
         }
     } catch (error: any) {
         const serverMessage = error.response?.data?.message || "Ocurrió un error al intentar enviar el correo.";
         alert(serverMessage);
     } finally {
         setSendingToSupplierId(null);
     }
  };

  const existingIds = data.requestQuoteSuppliers?.map((s: any) => s.supplierId) || [];

  return (
    <div className="animate-in fade-in duration-500 space-y-6">
      <div className="bg-white p-8 rounded-3xl border border-[#F2F2F2] shadow-sm">
        
        {/* CABECERA Y ACCIONES */}
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="p-5 bg-slate-50 rounded-2xl">
            <FileText className="h-12 w-12 text-slate-400" />
          </div>
          
          <div className="flex-1 text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <h3 className="text-2xl font-bold text-[#1C1C1C]">Solicitud N° {data.number}</h3>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 px-3 py-1">
                {data.status}
              </Badge>
            </div>
            <p className="text-slate-500 text-sm">
               Documento disponible para descarga oficial y gestión de proveedores.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <Button 
              variant="outline"
              onClick={() => setIsModalOpen(true)}
              className="flex-1 md:flex-none border-slate-200 text-slate-700 font-semibold px-6 py-6 rounded-xl hover:bg-slate-50"
            >
              <UserPlus className="mr-2 h-5 w-5 text-[#E7313C]" />
              Agregar proveedor
            </Button>

            <Button 
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="flex-1 md:flex-none bg-[#E7313C] hover:bg-[#c92a34] text-white font-bold px-8 py-6 rounded-xl shadow-lg"
            >
              {isDownloading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Download className="mr-2 h-5 w-5" />}
              {isDownloading ? "Generando..." : "Descargar PDF"}
            </Button>
          </div>
        </div>

        <hr className="my-6 border-[#F2F2F2]" />

        {/* CONTENIDO: INFO Y LISTA DE PROVEEDORES */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* INFO GENERAL */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-50 rounded-lg">
                <Calendar className="h-5 w-5 text-slate-400" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Fecha de Creación de Solicitud</p>
                <p className="text-sm font-semibold text-slate-700">
                  {formatDateSafe(data.createdAt)}
                </p>
              </div>
            </div>
          </div>

          {/* LISTA DE PROVEEDORES VINCULADOS */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-50 rounded-lg">
                <Users className="h-5 w-5 text-slate-400" />
              </div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Proveedores Vinculados ({existingIds.length})
              </p>
            </div>

            <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 min-h-[100px]">
              {data.requestQuoteSuppliers && data.requestQuoteSuppliers.length > 0 ? (
                <div className="grid gap-3">
                  {data.requestQuoteSuppliers.map((rs: any, index: number) => {
                    // Comprobamos si ya se envió (SentAt no es vacío ni "0001")
                    const isSent = Boolean(rs.sentAt && rs.sentAt.trim() !== "" && !rs.sentAt.startsWith("0001"));
                    const isSending = sendingToSupplierId === rs.supplierId;

                    return (
                    <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm transition-all hover:border-slate-200">
                      
                      <div className="flex items-start gap-3">
                        <div className="bg-slate-50 p-2 rounded-full mt-1">
                          <Users className="h-4 w-4 text-slate-400" />
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-sm font-bold text-slate-800 truncate" title={rs.supplierName}>
                            {rs.supplierName || `Proveedor ID: ${rs.supplierId}`}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                            <span className="font-mono bg-slate-100 px-1.5 rounded text-[10px]">{rs.supplierRut || 'Sin RUT'}</span>
                            <span className="truncate">{rs.supplierEmail || 'Sin email'}</span>
                          </div>
                          {isSent && (
                             <p className="text-[10px] text-emerald-600 mt-1.5 flex items-center gap-1 font-medium">
                                <CheckCircle2 className="h-3 w-3" /> Enviado el {formatDateSafe(rs.sentAt)}
                             </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleRemoveSupplier(rs.supplierId, rs.supplierName)}
                          className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Remover de la solicitud"
                          disabled={isSending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        
                        <Button 
                          onClick={() => handleSendEmail(rs.supplierId, rs.supplierName)}
                          size="sm"
                          disabled={isSending || isSent}
                          className={cn(
                            "h-8 text-xs px-3 shadow-sm rounded-lg transition-colors min-w-[90px]",
                            isSent 
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50 opacity-80" 
                              : "bg-[#1C1C1C] hover:bg-black text-white"
                          )}
                        >
                          {isSending ? (
                            <><Loader2 className="h-3 w-3 mr-1.5 animate-spin" /> Enviando</>
                          ) : isSent ? (
                            <><CheckCircle2 className="h-3 w-3 mr-1.5" /> Enviado</>
                          ) : (
                            <><Send className="h-3 w-3 mr-1.5" /> Enviar</>
                          )}
                        </Button>
                      </div>
                    </div>
                  )})}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                   <Users className="h-8 w-8 mb-2 opacity-20" />
                   <p className="text-sm italic">No hay proveedores asociados a esta solicitud.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AddSupplierModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmSuppliers}
        existingSupplierIds={existingIds} 
      />
    </div>
  )
}