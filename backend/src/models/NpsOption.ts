import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import NpsSurvey from "./NpsSurvey";



@Table
class NpsOption extends Model<NpsOption> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  command: string;

  @Column
  description: string;

  @Column
  order: number;

  @ForeignKey(() => NpsSurvey)
  @Column
  npsSurveyId: number;

  @BelongsTo(() => NpsSurvey, "npsSurveyId")
  npsSurvey: NpsSurvey;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default NpsOption;
