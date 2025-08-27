import { Sequelize } from "sequelize-typescript";
import User from "../models/User";
import Setting from "../models/Setting";
import Contact from "../models/Contact";
import Ticket from "../models/Ticket";
import Whatsapp from "../models/Whatsapp";
import ContactCustomField from "../models/ContactCustomField";
import Message from "../models/Message";
import Queue from "../models/Queue";
import WhatsappQueue from "../models/WhatsappQueue";
import UserQueue from "../models/UserQueue";
import QuickAnswer from "../models/QuickAnswer";
import QueueOption from "../models/QueueOption";
import Schedule from "../models/Schedule";
import Tag from "../models/Tag";
import TicketTag from "../models/TicketTag";
import Baileys from "../models/Baileys";
import Bot from "../models/Bot";
import BaileysSessions from "../models/BaileysSessions";
import CategoryClassification from "../models/CategoryClassification";
import SubCategoryClassification from "../models/SubCategoryClassification";
import Classification from "../models/Classification";
import NpsSurvey from "../models/NpsSurvey";
import NpsOption from "../models/NpsOption";
import NpsResult from "../models/NpsResult";
import Expedient from "../models/Expedient";
import NotWorkingHour from "../models/NotWorkingHour";
import WorkingHour from "../models/WorkingHour";
import UsersBotList from "../models/UsersBotList";
import ApiToken from "../models/ApiToken";
import Integration from "../models/Integration";
import Location from "../models/Location";

// eslint-disable-next-line
const dbConfig = require("../config/database");
// import dbConfig from "../config/database";

const sequelize = new Sequelize(dbConfig);

const models = [
  User,
  Contact,
  Ticket,
  Message,
  Whatsapp,
  ContactCustomField,
  Setting,
  Queue,
  Baileys,
  WhatsappQueue,
  UserQueue,
  QuickAnswer,
  QueueOption,
  Schedule,
  Tag,
  TicketTag,
  Bot,
  BaileysSessions,
  CategoryClassification,
  SubCategoryClassification,
  Classification,
  NpsSurvey,
  NpsOption,
  NpsResult,
  Expedient,
  NotWorkingHour,
  WorkingHour,
  UsersBotList,
  ApiToken,
  Integration,
  Location
];

sequelize.addModels(models);

export default sequelize;
