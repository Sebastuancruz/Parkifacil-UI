import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { SystemService } from '../../service/system.service';

interface Zona {
  id?: number;
  nombre: string;
  descripcion?: string;
  status?: boolean;
}

@Component({
  selector: 'app-zones-catalog',
  standalone: true,
  imports: [
    CommonModule,
    ToastModule,
    ToolbarModule,
    TableModule,
    InputTextModule,
    ButtonModule,
    DialogModule,
    FormsModule,
    ReactiveFormsModule,
    TooltipModule,
  ],
  providers: [MessageService],
  templateUrl: './zones-catalog.component.html',
  styleUrl: './zones-catalog.component.scss'
})
export class ZonesCatalogComponent implements OnInit {

  systemService = inject(SystemService);
  messageService = inject(MessageService);

  zones: Zona[] = [];
  selectedZone!: Zona;
  selectedZoneName = '';
  visibleModal = false;
  visibleModalDelete = false;
  mode = 'register';
  dialogHeader = 'Registrar zona';
  idEdit: number | null = null;

  zonaForm = new FormGroup({
    nombre: new FormControl('', [Validators.required]),
    descripcion: new FormControl(''),
  });

  ngOnInit(): void {
    this.getZonas();
  }

  getZonas() {
    this.systemService.getZonasActivas().subscribe((data) => {
      this.zones = data || [];
    });
  }

  registerZone() {
    if (!this.zonaForm.valid) {
      this.addWarning('warn', 'Favor de llenar el nombre de la zona', 'Campos vacíos');
      return;
    }

    this.systemService.registerZona(this.zonaForm.value).subscribe({
      next: () => {
        this.addWarning('success', 'Zona registrada con éxito', 'Éxito');
        this.getZonas();
        this.cancelEdit();
      },
      error: () => {
        this.addWarning('error', 'Error al intentar registrar la zona', 'Error');
      }
    });
  }

  edit(zone: Zona) {
    this.idEdit = zone.id ?? null;
    this.zonaForm.patchValue(zone);
    this.mode = 'edit';
    this.dialogHeader = 'Editar zona';
    this.visibleModal = true;
  }

  cancelEdit() {
    this.visibleModal = false;
    this.zonaForm.reset();
    this.mode = 'register';
    this.dialogHeader = 'Registrar zona';
    this.idEdit = null;
  }

  confirmEdit() {
    if (!this.zonaForm.valid) {
      this.addWarning('warn', 'Favor de llenar el nombre de la zona', 'Campos vacíos');
      return;
    }

    this.systemService.editZona({ ...this.zonaForm.value, id: this.idEdit }).subscribe({
      next: () => {
        this.addWarning('success', 'Zona editada con éxito', 'Éxito');
        this.getZonas();
        this.cancelEdit();
      },
      error: () => {
        this.addWarning('error', 'Error al intentar editar la zona', 'Error');
      }
    });
  }

  deleteModal(zone: Zona) {
    this.selectedZone = zone;
    this.selectedZoneName = zone.nombre;
    this.visibleModalDelete = true;
  }

  confirmDelete() {
    this.systemService.removeZona(this.selectedZone.id as number).subscribe({
      next: () => {
        this.addWarning('success', 'Zona eliminada con éxito', 'Éxito');
        this.getZonas();
        this.visibleModalDelete = false;
      },
      error: () => {
        this.addWarning('error', 'Error al intentar eliminar la zona', 'Error');
      }
    });
  }

  addWarning(severity: string, message: string, resumen: string) {
    this.messageService.add({ severity, summary: resumen, detail: message });
  }
}