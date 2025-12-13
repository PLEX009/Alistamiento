import { useState, useEffect } from 'react';
import { GraduationCap, Upload, Edit, Trash2, Plus } from 'lucide-react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import ProjectPDFUpload from '../pages/ProjectPDFUpload';
import PDFUploadAdmin from '../pages/PDFUploadAdmin';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

import { apiService } from '../../services/api';
import type { ProgramaFormativo } from '../types';
import { ProgramasFormModal } from './ProgramasFormModal';

export function ProgramasTab() {
  const [programas, setProgramas] = useState<ProgramaFormativo[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [selectedPrograma, setSelectedPrograma] = useState<ProgramaFormativo | null>(null);
  const [showSecondImportStep, setShowSecondImportStep] = useState(false);

  useEffect(() => {
    loadProgramas();
  }, []);

  const loadProgramas = async () => {
    setLoading(true);
    try {
      const resp = await apiService.getProgramas();
      if (resp.success && resp.data) {
        setProgramas(resp.data as ProgramaFormativo[]);
      }
    } catch (err) {
      console.error('Error cargando programas:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedPrograma(null);
    setIsFormOpen(true);
  };



  const handleEdit = (programa: ProgramaFormativo) => {
    setSelectedPrograma(programa);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este programa? Esta acción no se puede deshacer.')) {
      try {
        await apiService.deletePrograma(id);
        loadProgramas();
      } catch (error) {
        console.error('Error al eliminar programa:', error);
        alert('Error al eliminar el programa');
      }
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Programas Formativos</CardTitle>
              <CardDescription>
                Gestiona los programas de formación del SENA
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-[#2E7D32] text-[#2E7D32] hover:bg-green-50">
                    <Upload className="w-4 h-4 mr-2" />
                    Importar PDF
                  </Button>
                </DialogTrigger>

                <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Importar Programa desde PDF</DialogTitle>
                    <DialogDescription>
                      Carga el PDF del proyecto formativo para extraer la información automáticamente.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="mt-4 space-y-6">
                    <div>
                      <h4 className="text-sm font-semibold mb-3 text-gray-900">1) Cargar PDF del Programa / Proyecto</h4>
                      <PDFUploadAdmin onSuccess={() => {
                        setShowSecondImportStep(true);
                        loadProgramas();
                      }} />
                    </div>

                    {showSecondImportStep && (
                      <div className="pt-4 border-t border-gray-200">
                        <h4 className="text-sm font-semibold mb-3 text-gray-900">2) Revisión / Procesamiento adicional</h4>
                        <ProjectPDFUpload idPrograma={programas[0]?.id} onSuccess={() => {
                          setIsImportOpen(false);
                          loadProgramas();
                        }} />
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-6 text-center text-sm text-gray-500">Cargando programas...</div>
          ) : null}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {programas.map((programa) => (
              <div
                key={programa.id}
                className="p-6 bg-white border-2 border-[#2E7D32] rounded-lg hover:shadow-lg transition-shadow relative group"
              >
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-blue-600 hover:bg-blue-50"
                    onClick={() => handleEdit(programa)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-600 hover:bg-red-50"
                    onClick={() => handleDelete(programa.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 bg-[#2E7D32] rounded-lg flex items-center justify-center flex-shrink-0">
                    <GraduationCap className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 pr-16">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold text-gray-900">
                        {programa.codigo}
                      </span>
                      <span className="text-sm text-gray-600">-</span>
                      <span className="text-sm font-medium text-gray-700">
                        {programa.nombre || programa.nombre_programa}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mb-1">
                      <span className="font-medium">Título:</span> {programa.titulo_obtenido}
                    </p>
                    <p className="text-xs text-gray-600">
                      <span className="font-medium">Tipo:</span> {programa.tipo_programa}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>Duración Total:</span>
                    <span className="text-gray-900 font-medium">{programa.duracion_total_programa || programa.duracion_total}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Etapa Lectiva:</span>
                    <span className="text-gray-900 font-medium">{programa.duracion_etapa_lectiva || programa.duracion_lectiva}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Etapa Productiva:</span>
                    <span className="text-gray-900 font-medium">{programa.duracion_etapa_productiva || programa.duracion_productiva}h</span>
                  </div>
                  {programa.fecha_inicio && (
                    <div className="flex justify-between pt-2 border-t border-gray-200">
                      <span>Fecha Inicio:</span>
                      <span className="text-gray-900 font-medium">{new Date(programa.fecha_inicio).toLocaleDateString()}</span>
                    </div>
                  )}

                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <ProgramasFormModal
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        programaToEdit={selectedPrograma}
        onSuccess={loadProgramas}
      />
    </div>
  );
}
