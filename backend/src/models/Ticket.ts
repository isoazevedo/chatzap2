import {Table,Column,Model,PrimaryKey,ForeignKey,BelongsTo,HasMany,AutoIncrement,Default,BeforeCreate,BelongsToMany, DataType} from "sequelize-typescript";
import { v4 as uuidv4 } from "uuid";

import Contact from "./Contact";
import Message from "./Message";
import Queue from "./Queue";
import QueueOption from "./QueueOption";
import Tag from "./Tag";
import TicketTag from "./TicketTag";
import User from "./User";
import Whatsapp from "./Whatsapp";
import { add } from "date-fns";
import ApiToken from "./ApiToken";

@Table
class Ticket extends Model<Ticket> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column({ defaultValue: "pending" })
  status: string;

  @Column
  unreadMessages: number;

  @Column
  lastMessage: string;

  @Default(false)
  @Column
  isGroup: boolean;

  @Column
  openOutOffExpedient: Date;

  @Column
  pendingOutOffExpedient: Date;

  @Default(2) // 1 = active, 2 = receptive, 3 = api
  @Column
  source: number;

  @Column
  createdAt: Date;

  @Column
  updatedAt: Date;

  @ForeignKey(() => User)
  @Column
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @ForeignKey(() => Whatsapp)
  @Column
  whatsappId: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  @ForeignKey(() => Queue)
  @Column
  queueId: number;

  @BelongsTo(() => Queue)
  queue: Queue;

  @ForeignKey(() => ApiToken)
  @Column
  apiTokenId: number;

  @BelongsTo(() => ApiToken)
  apiToken: ApiToken;

  @Column
  timeLimitReopen: Date;

  @Column({ defaultValue: "baileys" })
  channel: string;

  @Column
  chatbot: boolean;

  @ForeignKey(() => QueueOption)
  @Column
  queueOptionId: number;

  @BelongsTo(() => QueueOption)
  queueOption: QueueOption;

  @HasMany(() => Message)
  messages: Message[];

  @HasMany(() => TicketTag)
  ticketTags: TicketTag[];

  @BelongsToMany(() => Tag, () => TicketTag)
  tags: Tag[];

  @Default(uuidv4())
  @Column
  uuid: string;

  @Column
  firstHumanInteraction: Date;

  @Column
  arrivedInQueue: Date;

  @Column(DataType.VIRTUAL)
  get webhookExpiration(): Date | null {
    if (this.getDataValue("whatsapp")?.webhookLimitMilliseconds) {
      return   add(new Date(this.getDataValue("createdAt").getTime()), {seconds: this.getDataValue("whatsapp")?.webhookLimitMilliseconds / 1000})
      //return `public/${this.getDataValue("companyId")}/repository/${this.getDataValue("mediaUrl")}`;
    }
    return null;
  }

  @BeforeCreate
  static setUUID(ticket: Ticket) {
    ticket.uuid = uuidv4();
  }
}

export default Ticket;
