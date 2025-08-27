import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import Expedient from "./Expedient";

@Table
class NotWorkingHour extends Model<NotWorkingHour> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  type: string;

  @Column
  message: string;

  @Column
  description: string;

  @Column
  startHour: Date;

  @Column
  endHour: Date;

  @ForeignKey(() => Expedient)
  @Column
  expedientId: number;

  @BelongsTo(() => Expedient)
  expedient: Expedient;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default NotWorkingHour;
