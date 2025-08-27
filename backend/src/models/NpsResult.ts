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
import Ticket from "./Ticket";
import Contact from "./Contact";
import User from "./User";
import Queue from "./Queue";
import Classification from "./Classification";
import NpsSurvey from "./NpsSurvey";



@Table
class NpsResult extends Model<NpsResult> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  command: string;

  @Column
  description: string;

  @Column
  comment: string;

  @Column
  status: string;

  @ForeignKey(() => Ticket)
  @Column
  ticketNpsTempId: number;

  @BelongsTo(() => Ticket, "ticketNpsTempId")
  ticketNpsTemp: Ticket;
  
  @ForeignKey(() => Ticket)
  @Column
  ticketId: number;

  @BelongsTo(() => Ticket, "ticketId")
  ticket: Ticket;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact, "contactId")
  contact: Contact;

  @ForeignKey(() => User)
  @Column
  userId: number;

  @BelongsTo(() => User, "userId")
  user: User;


  @ForeignKey(() => Queue)
  @Column
  queueId: number;

  @BelongsTo(() => Queue, "queueId")
  queue: Queue;

  @ForeignKey(() => Classification)
  @Column
  classificationId: number;

  @BelongsTo(() => Classification, "classificationId")
  classification: Classification;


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

export default NpsResult;
