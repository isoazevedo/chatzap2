import React, { useState, useEffect, useReducer } from "react";
import { toast } from "react-toastify";
import openSocket from "socket.io-client";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import IconButton from "@material-ui/core/IconButton";
import SearchIcon from "@material-ui/icons/Search";
import TextField from "@material-ui/core/TextField";
import InputAdornment from "@material-ui/core/InputAdornment";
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
import NpsOptionModal from "../../components/NpsOptionModal";


const reducer = (state, action) => {
  if (action.type === "LOAD_DATAS") {
    const expedients = action.payload;
    const newExpedients = [];

    expedients.forEach((expedient) => {
      const expedientIndex = state.findIndex(
        (u) => u.id === expedient.id
      );
      if (expedientIndex !== -1) {
        state[expedientIndex] = expedient;
      } else {
        newExpedients.push(expedient);
      }
    });

    return [...state, ...newExpedients];
  }

  if (action.type === "UPDATE_DATAS") {
    const expedient = action.payload;
    const expedientIndex = state.findIndex(
      (u) => u.id === expedient.id
    );

    if (expedientIndex !== -1) {
      state[expedientIndex] = expedient;
      return [...state];
    } else {
      return [expedient, ...state];
    }
  }

  if (action.type === "DELETE_DATA") {
    const expedientId = action.payload;

    const expedientIndex = state.findIndex(
      (u) => u.id === expedientId
    );
    if (expedientIndex !== -1) {
      state.splice(expedientIndex, 1);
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

const Expedient = () => {
  const classes = useStyles();
  const history = useHistory();

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedExpedient, setSelectedExpedient] =
    useState(null);

  const [deletingExpedient, setDeletingExpedient] =
    useState(null);
  const [npsOptionModalOpen, setNpsOptionModalOpen] =
    useState(false);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [expedients, dispatch] = useReducer(reducer, []);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  const fetchExpedients = async () => {
    try {
      const { data } = await api.get("/expedient/", {
        params: { searchParam, pageNumber },
      });
      dispatch({
        type: "LOAD_DATAS",
        payload: data.expedients,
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
      fetchExpedients();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const socket = openSocket(process.env.REACT_APP_BACKEND_URL);

    socket.on("expedient", (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({
          type: "UPDATE_DATAS",
          payload: data.expedient,
        });
      }

      if (data.action === "delete") {
        dispatch({
          type: "DELETE_DATA",
          payload: +data.expedientId,
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleCreteNpsHigh = async () => {

    try {

        const {data} = await api.post("/expedientHigh");
        toast.info(i18n.t("expedient.toasts.createdHigh"),{autoClose:false});
        history.push(`./expedientManager/${data.id}`) 
      }
      
     catch (err) {
      toastError(err);
    }


  };


  const handleCloseNpsOptionModal = () => {
    setSelectedExpedient(null);
    setNpsOptionModalOpen(false);
    fetchExpedients();
  };


  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditExpedient = (expedient) => {
    setSelectedExpedient(expedient);
    setNpsOptionModalOpen(true);
  };

  const handleDeleteExpedient = async (
    expedientId
  ) => {
    try {
      await api.delete(`/expedient/${expedientId}`);
      toast.success(i18n.t("expedient.toasts.deleted"));
      dispatch({ type: "RESET" });
      fetchExpedients();
    } catch (err) {
      toastError(err);
    }
    setDeletingExpedient(null);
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

  return (
    <MainContainer>
      <ConfirmationModal
        title={
          deletingExpedient &&
          `${i18n.t("expedient.confirmationModal.deleteTitle")} ${
            deletingExpedient.name
          }?`
        }
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() =>
          handleDeleteExpedient(deletingExpedient.id)
        }
      >
        {i18n.t("expedient.confirmationModal.deleteMessage")}
      </ConfirmationModal>

      <MainHeader>
        <Title>{i18n.t("expedient.title.title")}</Title>
      </MainHeader>
      <Grid spacing={2} container>
        <Grid item xs={12}>
          <div className={classes.headerBar}>
            <TextField
              placeholder={i18n.t("contacts.searchPlaceholder")}
              type="search"
              value={searchParam}
              onChange={handleSearch}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon style={{ color: "gray" }} />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant="contained"
              color="primary"

              onClick={()=>{ history.push("/expedientManager");}}
            >
              {i18n.t("expedient.buttons.addNormal")}
            </Button>
            <Button
              variant="contained"
              color="primary"

              onClick={handleCreteNpsHigh}
            >
              {i18n.t("expedient.buttons.addHigh")}
            </Button>
          </div>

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
                    {i18n.t("expedient.table.name")}
                  </TableCell>
                  <TableCell align="center">
                    {i18n.t("expedient.table.message")}
                  </TableCell>
                  <TableCell align="center">
                    {i18n.t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <>
                  {expedients?.map((expedient) => (
                    <TableRow key={expedient.id}>
                      <TableCell align="center">
                        {expedient.name}
                      </TableCell>
                      <TableCell align="center">
                        {expedient?.message}
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={() => { history.push(`./expedientManager/${expedient.id}`) }
                          }
                        >
                          <EditIcon />
                        </IconButton>

                        <IconButton
                          size="small"
                          onClick={(e) => {
                            setConfirmModalOpen(true);
                            setDeletingExpedient(
                              expedient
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

export default Expedient;
