import { Request, Response } from "express";
import AttendanceReportService from "../services/ReportService/AttendanceReportService";
import AttendanceDashService from "../services/ReportService/AttendanceDashService";
import ReportService from "../services/ClassificationServices/ReportService";
import ReportNpsService from "../services/NpsResultServices/ReportService";
import { MonitorService } from "../services/ReportService/MonitorService";


type IndexQuery = {
  filterParams: any;
};

export const reportAttendance = async (req: Request, res: Response): Promise<Response> => {
  const filterParams = req.query as IndexQuery;
    

  const { reportData } = await AttendanceReportService({
    filterParams});

return res.json( {reportData} );
};
export const reportClassification = async (req: Request, res: Response): Promise<Response> => {
  const filterParams = req.query as IndexQuery;
    

  const { reportData } = await ReportService({
    filterParams});

return res.json( {reportData} );
};

export const reportNps= async (req: Request, res: Response): Promise<Response> => {
  const filterParams = req.query as IndexQuery;
    

  const { reportData } = await ReportNpsService({
    filterParams});

return res.json( {reportData} );
};

export const dash = async (req: Request, res: Response): Promise<Response> => {
  const filterParams = req.query as IndexQuery;
    

  const { reportData } = await AttendanceDashService({
    filterParams});

return res.json( {reportData} );
};

export const monitor = async (req: Request, res: Response): Promise<Response> => {
 
  const  data  = await MonitorService();

return res.json( data );
};
