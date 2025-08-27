import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  DataType,
  BeforeCreate,
  BeforeUpdate,
  PrimaryKey,
  AutoIncrement,
  Default,
  HasMany,
  BelongsToMany,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import { hash, compare } from "bcryptjs";
import Ticket from "./Ticket";
import Queue from "./Queue";
import UserQueue from "./UserQueue";
import NpsSurvey from "./NpsSurvey";
import { convertForHours } from "../services/ReportService/AttendanceDashService";
import UsersBotList from "./UsersBotList";
import Whatsapp from "./Whatsapp";

@Table
class User extends Model<User> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  email: string;

  @Column(DataType.VIRTUAL)
  password: string;

  @Column
  passwordHash: string;

  @Default(0)
  @Column
  tokenVersion: number;

  @Default("admin")
  @Column
  profile: string;

  @Default("all")
  @Column
  allowViewCloseTickets: string;

  @Default("disabled")
  @Column
  classificationPermission: string;

  @Default(1)
  @Column
  allowNoQueue: number;

  @Default(true)
  @Column
  allowSignature: boolean;

  @Default(true)
  @Column
  enableSignature: boolean;


  @Default(0)
  @Column
  allowMultipleTickets: number;


  @Default(0)
  @Column
  allowTicketExport: number;

  @Default(1)    // 0 - desabilitado  / 1 - contatos / 2 - grupos / 3 - contatos e grupos
  @Column
  enableGreeting: number;

  @Default(1) // 0 - desabilitado  / 1 - contatos / 2 - grupos / 3 - contatos e grupos
  @Column
  enableTransfer: number;

  @Default(1) // 0 - desabilitado  / 1 - contatos / 2 - grupos / 3 - contatos e grupos
  @Column
  enableFarewell: number;

  @Default(0)
  @Column
  allowViewPendingTickets: number;

  @Default(0)
  @Column
  allowEnableGreeting: number;

  @ForeignKey(() => Whatsapp)
  @Column
  whatsappId: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  @ForeignKey(() => NpsSurvey)
  @Column
  npsSurveyId: number;

  @BelongsTo(() => NpsSurvey)
  npsSurvey: NpsSurvey;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @Column
  lastPresence: Date;

  @HasMany(() => Ticket)
  tickets: Ticket[];

  @HasMany(() => UsersBotList)
  usersBotList: UsersBotList[];

  @BelongsToMany(() => Queue, () => UserQueue)
  queues: Queue[];

  @Column(DataType.VIRTUAL)
  get userStatus(): string | null {
    if (this.getDataValue("tokenVersion") === 0) {
      return "offline"
    } else
      if (this.getDataValue("lastPresence")) {
        let st = "offline"
        let sTime = new Date().getTime() - new Date(this.getDataValue("lastPresence")).getTime()
        let time = 1000 * 60 * 10 // se o a ultima confirmação de presença é 10 minutos atrás marca como online
        if (sTime < time) {
          st = "online"
        }
        else {
          st = "offline a " + convertForHours(sTime)
        }
        return st
      }
    return "offline"
  }


  @BeforeUpdate
  @BeforeCreate
  static hashPassword = async (instance: User): Promise<void> => {
    if (instance.password) {
      instance.passwordHash = await hash(instance.password, 8);
    }
  };

  public checkPassword = async (password: string): Promise<boolean> => {
    return compare(password, this.getDataValue("passwordHash"));
  };
}

export default User;

export const userAttributes = [
  "id", "name", "email", "tokenVersion", "profile", "allowViewCloseTickets", "classificationPermission",
  "allowNoQueue", "allowSignature", "enableSignature", "allowMultipleTickets", "allowTicketExport",
  "enableGreeting", "enableTransfer", "enableFarewell", "allowViewPendingTickets", "allowEnableGreeting",
  "npsSurveyId", "createdAt", "updatedAt", "lastPresence", "userStatus",
]
