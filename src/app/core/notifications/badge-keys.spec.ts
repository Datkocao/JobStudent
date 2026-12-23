import { Application } from '../../models/application.model';
import { notices } from './badge-keys';

function application(id: string, status: Application['status'], day: number): Application {
  return { id, status, createdAt: new Date(2026, 11, day) } as Application;
}

describe('notices', () => {
  const list = [
    application('a', 'accepted', 1),
    application('b', 'pending', 2),
    application('c', 'rejected', 3),
  ];

  it('sinh viên chỉ thấy đơn đã có kết quả, mục chưa xem lên đầu', () => {
    const result = notices('student', list, new Set(['c:rejected']));
    expect(result.map((item) => item.application.id).join()).toBe('a,c');
    expect(result[0].isNew).toBe(true);
  });

  it('nhà tuyển dụng chỉ thấy đơn đang chờ', () => {
    const result = notices('employer', list, new Set<string>());
    expect(result.map((item) => item.application.id).join()).toBe('b');
  });
});
