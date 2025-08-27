import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  PrimaryKey,
  AutoIncrement,
  Default,
  BelongsToMany
} from "sequelize-typescript";

import User from "./User";
import Queue from "./Queue";
import UsersBotList from "./UsersBotList";

@Table
class Bot extends Model<Bot> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  commandBot: string;

  @Column
  commandType: number;

  @Default(null)
  @Column
  descriptionBot: string;

  @Default(null)
  @Column
  showMessage: string;

  @ForeignKey(() => User)
  @Default(null)
  @Column
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @ForeignKey(() => Queue)
  @Default(null)
  @Column
  queueId: number;

  @BelongsTo(() => Queue)
  queue: Queue;

  @BelongsToMany(() => User, () => UsersBotList)
  users: User[];

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default Bot;
