import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmService, ConfirmOptions } from '../../../services/confirm.service';
import { ConfirmModalComponent } from '../confirm-modal/confirm-modal.component';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, ConfirmModalComponent],
  template: `
    <app-confirm-modal
      [show]="showModal"
      [title]="options?.title || 'Confirmation'"
      [message]="options?.message || ''"
      [confirmText]="options?.confirmText || 'Confirmer'"
      [cancelText]="options?.cancelText || 'Annuler'"
      [type]="options?.type || 'warning'"
      (confirm)="onConfirm()"
      (cancel)="onCancel()"
      (close)="onCancel()"
    ></app-confirm-modal>
  `
})
export class ConfirmDialogComponent implements OnInit, OnDestroy {
  showModal = false;
  options: ConfirmOptions | null = null;
  private resultSubject: any = null;
  private subscription?: Subscription;

  constructor(private confirmService: ConfirmService) {}

  ngOnInit(): void {
    this.subscription = this.confirmService.confirm$.subscribe(({ options, result }) => {
      this.options = {
        title: options.title || 'Confirmation',
        message: options.message,
        confirmText: options.confirmText || 'Confirmer',
        cancelText: options.cancelText || 'Annuler',
        type: options.type || 'warning'
      };
      this.resultSubject = result;
      this.showModal = true;
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  onConfirm(): void {
    if (this.resultSubject) {
      this.resultSubject.next(true);
      this.resultSubject.complete();
    }
    this.showModal = false;
    this.options = null;
    this.resultSubject = null;
  }

  onCancel(): void {
    if (this.resultSubject) {
      this.resultSubject.next(false);
      this.resultSubject.complete();
    }
    this.showModal = false;
    this.options = null;
    this.resultSubject = null;
  }
}

