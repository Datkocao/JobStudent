import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

/** Giá trị lưu trong Firestore giữ nguyên tiếng Việt, chỉ dịch nhãn hiển thị. */
const KEYS: Record<string, string> = {
  'Phục vụ': 'jobTypeService', 'Bán hàng': 'jobTypeSales', 'Gia sư': 'jobTypeTutor',
  'Giao hàng': 'jobTypeDelivery', 'Khác': 'jobTypeOther',
  'Sáng': 'shiftMorning', 'Chiều': 'shiftAfternoon', 'Tối': 'shiftEvening',
  T2: 'monday', T3: 'tuesday', T4: 'wednesday', T5: 'thursday', T6: 'friday', T7: 'saturday', CN: 'sunday',
};

@Pipe({ name: 'label', pure: false })
export class LabelPipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  transform(value: string | readonly string[]): string {
    const list = typeof value === 'string' ? [value] : value;
    return list.map((item) => (KEYS[item] ? this.translate.instant(KEYS[item]) : item)).join(', ');
  }
}
