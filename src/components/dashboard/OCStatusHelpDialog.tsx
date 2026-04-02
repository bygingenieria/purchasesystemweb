"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { 
  HelpCircle, 
  Info, 
  FileSearch, 
  FileX, 
  MailCheck 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function OCStatusHelpDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 text-slate-600 border-slate-300">
          <HelpCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Guía de Orden de Compra</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[600px] max-h-[90vh] overflow-y-auto bg-white text-slate-900">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl text-[#1C1C1C]">
            <Info className="h-5 w-5 text-blue-600" />
            Estados de la Orden de Compra (OC)
          </DialogTitle>
          <DialogDescription>
            Definición de los estados de validación y despacho para las órdenes de compra generadas.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
            <StatusItem 
                badge="Esperando Aprobación" 
                color="bg-amber-50 text-amber-700 border-amber-200"
                icon={<FileSearch className="w-3.5 h-3.5"/>}
                desc="Estado inicial al crearse. Se mantiene a la espera del Gestor de Compras o Administrador para que dé la Aprobación a la Orden de Compra para ser enviada, modificada o cancelarla."
            />
            <StatusItem 
                badge="Enviada" 
                color="bg-emerald-50 text-emerald-700 border-emerald-200"
                icon={<MailCheck className="w-3.5 h-3.5"/>}
                desc="El Gestor de Compras o Administrador aprobó la Orden de Compra y esta fue enviada por correo al proveedor."
            />
            <StatusItem 
                badge="Cancelada" 
                color="bg-slate-50 text-slate-600 border-slate-200"
                icon={<FileX className="w-3.5 h-3.5"/>}
                desc="El Gestor de Compras o Administrador canceló la Orden de Compra, deteniendo el proceso de adquisición."
            />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StatusItem({ badge, color, desc, icon }: { badge: string, color: string, desc: string, icon: any }) {
    return (
        <div className="p-4 border rounded-lg bg-white shadow-sm hover:border-blue-100 transition-colors">
            <Badge variant="outline" className={`mb-2 ${color} gap-1.5 font-medium px-2.5 py-0.5`}>
                {icon} {badge}
            </Badge>
            <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
        </div>
    )
}