import React, { useState, useEffect, useReducer } from "react";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import IconButton from "@material-ui/core/IconButton";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import Title from "../../components/Title";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { Grid } from "@material-ui/core";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import WorkingHoursModal from "../../components/WorkingHoursModal";
import moment from "moment";

const reducer = (state, action) => {
  if (action.type === "LOAD_DATAS") {
    const workingHours = action.payload;
    const newworkingHours = [];

    workingHours.forEach((workingHour) => {
      const workingHourIndex = state.findIndex(
        (u) => u.id === workingHour.id
      );
      if (workingHourIndex !== -1) {
        state[workingHourIndex] = workingHour;
      } else {
        newworkingHours.push(workingHour);
      }
    });

    return [...state, ...newworkingHours];
  }

  if (action.type === "UPDATE_DATAS") {
    const workingHour = action.payload;
    const workingHourIndex = state.findIndex(
      (u) => u.id === workingHour.id
    );

    if (workingHourIndex !== -1) {
      state[workingHourIndex] = workingHour;
      return [...state];
    } else {
      return [workingHour, ...state];
    }
  }

  if (action.type === "DELETE_DATA") {
    const workingHourId = action.payload;

    const workingHourIndex = state.findIndex(
      (u) => u.id === workingHourId
    );
    if (workingHourIndex !== -1) {
      state.splice(workingHourIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const useStyles = makeStyles((theme) => ({
  mainPaper: {
    margin: theme.spacing(1),
    flex: 1,
    padding: theme.spacing(1),
    overflowY: "scroll",
    ...theme.scrollbarStyles,
  },
  headerBar: {
    marginBottom: theme.spacing(3),
    display: "flex",
    justifyContent: "space-around",
  },
}));

const diasDaSemana = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

const WorkingHours = ({ expedientId }) => {
  const classes = useStyles();
  const history = useHistory();
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedWorkingHour, setSelectedWorkingHour] = useState(null);

  const [deletingNpsSurvey, setDeletingNpsSurvey] =
    useState(null);
  const [workingHourModalOpen, setSelectedWorkingHourModalOpen] =
    useState(false);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [workingHours, dispatch] = useReducer(reducer, []);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  const fetchworkingHours = async () => {
    try {
      const { data } = await api.get(`/workingHourList/${expedientId}`, {
        params: { searchParam, pageNumber },
      });
      dispatch({
        type: "LOAD_DATAS",
        payload: data.workingHours,
      });
      setHasMore(data.hasMore);
      setLoading(false);
    } catch (err) {
      toastError(err);
    }
  };
  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      fetchworkingHours();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);



  const handleOpenNpsSurveyModal = () => {
    setSelectedWorkingHour(null);
    setSelectedWorkingHourModalOpen(true);
  };


  const handleCloseNpsSurveyModal = () => {
    setSelectedWorkingHour(null);
    setSelectedWorkingHourModalOpen(false);
    fetchworkingHours();
  };



  const handleEdit = (workingHour) => {
    console.log(workingHour)
    setSelectedWorkingHour(workingHour);
    setSelectedWorkingHourModalOpen(true);
  };

  const handleDeleteNpsSurvey = async (
    workingHourId
  ) => {
    try {
      await api.delete(`/workingHour/${workingHourId}`);
      toast.success(i18n.t("workingHour.toasts.deleted"));
      dispatch({ type: "RESET" });
      fetchworkingHours();
    } catch (err) {
      toastError(err);
    }
    setDeletingNpsSurvey(null);
    setSearchParam("");
    setPageNumber(1);
  };

  const loadMore = () => {
    setPageNumber((prevState) => prevState + 1);
  };

  const handleScroll = (e) => {
    if (!hasMore || loading) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - (scrollTop + 100) < clientHeight) {
      loadMore();
    }
  };

  const RenderDate = ({ type, date }) => {

    const dataAtual = new Date(date);
    const numeroDiaSemana = dataAtual.getDay();

    return (
      <>
        {type === "weekly" ?
          diasDaSemana[numeroDiaSemana] + " " + moment(dataAtual).format('HH:mm:ss')
          :
          moment(dataAtual).format('DD/MM/YYYY HH:mm:ss')

        }
      </>

    )
  }

  return (
    <MainContainer>
      <ConfirmationModal
        title={
          deletingNpsSurvey &&
          `${i18n.t("workingHour.confirmationModal.deleteTitle")} ${deletingNpsSurvey.name
          }?`
        }
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() =>
          handleDeleteNpsSurvey(deletingNpsSurvey.id)
        }
      >
        {i18n.t("workingHour.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <WorkingHoursModal
        open={workingHourModalOpen}
        expedientId={expedientId}
        onClose={handleCloseNpsSurveyModal}
        aria-labelledby="form-dialog-title"
        workingHoursId={
          selectedWorkingHour && selectedWorkingHour.id
        }
      />
      <MainHeader>
        <Title>{i18n.t("workingHours.title")}</Title>
        <Button
          style={{ marginLeft: 56 }}
          variant="contained"
          color="primary"
          onClick={handleOpenNpsSurveyModal}
        >
          {i18n.t("workingHours.buttons.add")}
        </Button>
      </MainHeader>
      <Grid spacing={12} container>
        <Grid item xs={12}>

          <Paper
            style={{ minHeight: "500px", maxHeight: "500px" }}
            className={classes.mainPaper}
            variant="outlined"
            onScroll={handleScroll}
          >
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell align="center">
                    {i18n.t("workingHours.table.type")}
                  </TableCell>
                  <TableCell align="center">
                    {i18n.t("workingHours.table.description")}
                  </TableCell>
                  <TableCell align="center">
                    {i18n.t("workingHours.table.startHour")}
                  </TableCell>
                  <TableCell align="center">
                    {i18n.t("workingHours.table.endHour")}
                  </TableCell>
                  <TableCell align="center">
                    {i18n.t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <>
                  {workingHours?.map((workingHour) => (
                    <TableRow key={workingHour.id}>
                      <TableCell align="center">
                        {i18n.t(`workingHours.type.${workingHour?.type}`)}
                      </TableCell>
                      <TableCell align="center">
                      {workingHour?.description}
                      </TableCell>
                      <TableCell align="center">
                        {RenderDate({ type: workingHour?.type, date: workingHour?.startHour })}
                      </TableCell>
                      <TableCell align="center">
                        {RenderDate({ type: workingHour?.type, date: workingHour?.endHour })}
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={() => { handleEdit(workingHour) }
                          }
                        >
                          <EditIcon />
                        </IconButton>

                        <IconButton
                          size="small"
                          onClick={(e) => {
                            setConfirmModalOpen(true);
                            setDeletingNpsSurvey(
                              workingHour
                            );
                          }}
                        >
                          <DeleteOutlineIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {loading && <TableRowSkeleton columns={1} />}
                </>
              </TableBody>
            </Table>
          </Paper>
        </Grid>
      </Grid>
    </MainContainer>
  );
};

export default WorkingHours;
