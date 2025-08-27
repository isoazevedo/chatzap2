import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  ForeignKey
} from "sequelize-typescript";
import User from "./User";
import Bot from "./Bot";

@Table
class UsersBotList extends Model<UsersBotList> {
  @ForeignKey(() => User)
  @Column
  userId: number;

  @ForeignKey(() => Bot)
  @Column
  botId: number;

  @Column
  limiteTickets: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default UsersBotList;
