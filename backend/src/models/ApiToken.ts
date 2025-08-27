import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  ForeignKey,
  BelongsTo,
  Default
} from "sequelize-typescript";
import Queue from "./Queue";
import User from "./User";
import { v4 as uuidv4 } from 'uuid';
import Whatsapp from "./Whatsapp";

@Table
class ApiToken extends Model<ApiToken> {
  @PrimaryKey
  @Default(()=>uuidv4())
  @Column
  id:string;

  @Column
  name:string;

  @Column
  signature:string;

  @Column
  typeToken:string;

  @Column
  webhookUrl:string;

  @Column
  webhookToken:string;

  @Column
  configToken:string;
  @Column
  timeOutTicketReOpen: number;

  @Column({ defaultValue: "closed" })
  ticketSetStatus: string;

  @ForeignKey(() => Queue)
  @Column
  queueId: number;
  @BelongsTo(() => Queue)
  queue: Queue;

  @ForeignKey(() => User)
  @Column
  userId: number;
  @BelongsTo(() => User)
  user: User;

  @ForeignKey(() => Whatsapp)
  @Column
  whatsappId: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;
  
  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;


}

export default ApiToken;
