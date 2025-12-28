import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

export interface ConfirmResult {
  confirmed: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmService {
  private confirmSubject = new Subject<{ options: ConfirmOptions; result: Subject<boolean> }>();
  
  confirm$: Observable<{ options: ConfirmOptions; result: Subject<boolean> }> = 
    this.confirmSubject.asObservable();

  confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      const result = new Subject<boolean>();
      
      result.subscribe((confirmed) => {
        resolve(confirmed);
      });
      
      this.confirmSubject.next({ options, result });
    });
  }
}

