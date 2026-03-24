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
  Clock, 
  CheckCircle2, 
  XCircle, 
  SendHorizontal 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Cotizaciones from '../../app/cotizacion/page';

export function StatusHelpDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 text-slate-600 border-slate-300">
          <HelpCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Guía de Estados</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[700px] max-h-[90vh] overflow-y-auto bg-white text-slate-900">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl text-[#1C1C1C]">
            <Info className="h-5 w-5 text-blue-600" />
            Estados de la Cotizacion
          </DialogTitle>
          <DialogDescription>
            Definición de los estados del ciclo de vida de una Cotizacion en el sistema.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <section className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-4">
                <StatusItem 
                    badge="Pendiente" 
                    color="bg-amber-50 text-amber-700 border-amber-200"
                    icon={<Clock className="w-3.5 h-3.5"/>}
                    desc="La solicitud ha sido creada y se encuentra a la espera de ser revisada."
                />
                <StatusItem 
                    badge="Aprobada" 
                    color="bg-emerald-50 text-emerald-700 border-emerald-200"
                    icon={<CheckCircle2 className="w-3.5 h-3.5"/>}
                    desc="La solicitud  ha sido validada satisfactoriamente para continuar el proceso."
                />
                <StatusItem 
                    badge="Rechazada" 
                    color="bg-red-50 text-red-700 border-red-200"
                    icon={<XCircle className="w-3.5 h-3.5"/>}
                    desc="La solicitud ha sido declinada."
                />
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StatusItem({ badge, color, desc, icon }: { badge: string, color: string, desc: string, icon: any }) {
    return (
        <div className="p-3 border rounded-lg bg-white shadow-sm hover:border-slate-300 transition-colors">
            <Badge variant="outline" className={`mb-2 ${color} gap-1.5 font-medium px-2 py-0.5`}>
                {icon} {badge}
            </Badge>
            <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
        </div>
    )
}