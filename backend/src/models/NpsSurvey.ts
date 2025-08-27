import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  Default
} from "sequelize-typescript";



@Table
class NpsSurvey extends Model<NpsSurvey> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  description: string;

  @Default(false)
  @Column
  isDeleted: boolean

  @Column
  msgReqParticipation: string;

  @Column
  msgThankNotParticipation: string;

  @Column
  msgReqPoints: string;

  @Column
  msgReqComments: string;

  @Column
  msgThankParticipation: string;

  @Column
  msgUnreportedClosed: string;

  @Column
  timeEndOfNotResponse: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default NpsSurvey;
