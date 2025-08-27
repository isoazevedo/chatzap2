import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  DataType,
  BelongsTo,
  ForeignKey
} from "sequelize-typescript";
import Contact from "./Contact";
import Ticket from "./Ticket";
import User from "./User";
import Queue from "./Queue";
import Whatsapp from "./Whatsapp";
import SubCategoryClassification from "./SubCategoryClassification";
import CategoryClassification from "./CategoryClassification";

@Table
class Classification extends Model<Classification> {
  @Column
  id: number;

  @Column(DataType.TEXT)
  description: string;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;
  @BelongsTo(() => Contact, "contactId")
  contact: Contact;

  @PrimaryKey
  @ForeignKey(() => Ticket)
  @Column
  ticketId: number;
  @BelongsTo(() => Ticket)
  ticket: Ticket;

  @ForeignKey(() => User)
  @Column
  userId: number;
  @BelongsTo(() => User)
  user: User;

  @ForeignKey(() => Queue)
  @Column
  queueId: number;
  @BelongsTo(() => Queue)
  queue: Queue;

  @ForeignKey(() => Whatsapp)
  @Column
  whatsappId: number;
  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  @ForeignKey(() => SubCategoryClassification)
  @Column
  subCategoryClassificationId: number;
  @BelongsTo(() => SubCategoryClassification)
  subCategoryClassification: SubCategoryClassification;


  @ForeignKey(() => CategoryClassification)
  @Column
  categoryClassificationId: number;
  @BelongsTo(() => CategoryClassification)
  categoryClassification: CategoryClassification;


  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

}

export default Classification;
