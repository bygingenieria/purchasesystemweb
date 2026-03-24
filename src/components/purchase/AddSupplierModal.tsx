"use client"

import { useState, useEffect } from "react"
import { Search, Loader2, X, UserPlus } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { supplierService } from "@/services/RequestQuoteServices"
import { SupplierSummary } from "@/interfaces/supplier"

interface AddSupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedIds: number[]) => Promise<void>;
  // 👇 NUEVO PROP: Recibe los IDs que ya están en la solicitud
  existingSupplierIds: number[]; 
}

export function AddSupplierModal({ isOpen, onClose, onConfirm, existingSupplierIds }: AddSupplierModalProps) {
  const [suppliers, setSuppliers] = useState<SupplierSummary[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadSuppliers = async () => {
      if (!isOpen) return;
      setIsLoading(true);
      try {
        const response = await supplierService.getAvailable(searchTerm);
        if (response.success && response.data) {
          // 👇 LA MAGIA: Filtramos para que NO aparezcan los que ya están asignados
          const filteredSuppliers = response.data.items.filter(
            (s) => !existingSupplierIds.includes(s.id)
          );
          setSuppliers(filteredSuppliers);
        }
      } catch (error) {
        console.error("Error al cargar proveedores:", error);
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(loadSuppliers, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, isOpen, existingSupplierIds]);

  const toggleSupplier = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleConfirmClick = async () => {
    setIsSubmitting(true);
    try {
      await onConfirm(selectedIds);
      setSelectedIds([]); 
      onClose();
    } catch (error) {
      console.error("Error al confirmar:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-6 bg-slate-50/50 border-b border-slate-100">
          <DialogTitle className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <UserPlus className="h-6 w-6 text-[#E7313C]" />
            Agregar Proveedores
          </DialogTitle>
          <p className="text-sm text-slate-500">
            Selecciona los proveedores para enviar esta solicitud de cotización.
          </p>
        </DialogHeader>

        <div className="p-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar por RUT, nombre o email..."
              className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-[#E7313C]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <ScrollArea className="h-[320px] rounded-xl border border-slate-100 bg-white">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-full py-20 gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
                <p className="text-sm text-slate-400">Cargando proveedores...</p>
              </div>
            ) : suppliers.length > 0 ? (
              <div className="p-2 space-y-1">
                {suppliers.map((s) => (
                  <div 
                    key={s.id} 
                    onClick={() => toggleSupplier(s.id)}
                    className={`flex items-center space-x-3 p-3 rounded-xl transition-all cursor-pointer ${
                      selectedIds.includes(s.id) ? "bg-red-50/50 border-red-100" : "hover:bg-slate-50"
                    }`}
                  >
                    <Checkbox 
                      id={`supplier-${s.id}`} 
                      checked={selectedIds.includes(s.id)}
                      onCheckedChange={() => toggleSupplier(s.id)}
                      className="data-[state=checked]:bg-[#E7313C] data-[state=checked]:border-[#E7313C]"
                    />
                    <div className="flex-1 min-w-0">
                      <label className="text-sm font-bold text-slate-700 block truncate cursor-pointer">
                        {s.businessName}
                      </label>
                      <div className="flex gap-2 text-[11px] text-slate-400">
                        <span>{s.rut}</span>
                        <span>•</span>
                        <span className="truncate">{s.email}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full py-20 text-slate-400">
                <p>No hay más proveedores disponibles.</p>
              </div>
            )}
          </ScrollArea>
        </div>

        <DialogFooter className="p-6 bg-slate-50/50 border-t border-slate-100 flex gap-3">
          <Button 
            variant="ghost" 
            onClick={onClose} 
            className="rounded-xl flex-1 font-semibold text-slate-500 hover:bg-slate-200"
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleConfirmClick} 
            disabled={selectedIds.length === 0 || isSubmitting}
            className="bg-[#E7313C] hover:bg-[#c92a34] text-white rounded-xl flex-[2] font-bold shadow-md shadow-red-200"
          >
            {isSubmitting ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              `Vincular ${selectedIds.length} Proveedor${selectedIds.length > 1 ? 'es' : ''}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}