export interface Job {
  id: string;
  employerId: string;
  title: string;
  description: string;
  requirements: string;
  /** Lương theo giờ, đơn vị đồng. */
  salary: number;
  area: string;
  type: string;
  shifts: string[];
  quantity: number;
  deadline: Date;
  createdAt: Date;
}
