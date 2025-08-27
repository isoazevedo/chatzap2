import React, { useState, useEffect, useContext } from "react";
import Button from "@material-ui/core/Button";
import TextField from "@material-ui/core/TextField";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import Autocomplete, {
  createFilterOptions,
} from "@material-ui/lab/Autocomplete";
import CircularProgress from "@material-ui/core/CircularProgress";
import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import ButtonWithSpinner from "../ButtonWithSpinner";
import ContactModal from "../ContactModal";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { Grid, ListItemText, MenuItem, Select } from "@material-ui/core";
import { toast } from "react-toastify";
import SelectGeneric from "../SelecteGeneric";

const filter = createFilterOptions({
  trim: true,
});

const NewTicketModal = ({ modalOpen, onClose, initialContact = {}, initialQueue = {}, initialNumber }) => {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [selectedContact, setSelectedContact] = useState(null);
  const [selectedQueue, setSelectedQueue] = useState("");
  const [newContact, setNewContact] = useState({});
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const { user } = useContext(AuthContext);
  const [defaultWhatsappId, setDefaultWhatsappId] = useState(null)
  const [whatsappId, setWhatsappId] = useState(null)
  const [renderInitialContact, setRenderInitialContact] = useState(false)

  useEffect(() => {

    if (modalOpen) {
      const fetchDefaultWhatsapp = async () => {


      if (user?.whatsappId) {
        setDefaultWhatsappId(user?.whatsappId)
      } else {
        try {

          const { data } = await api.get("/whatsapp/default");
          setDefaultWhatsappId(data?.id);
        } catch (err) {
          toastError(err)
        }
      }
      };
      fetchDefaultWhatsapp();
    }
  }, [modalOpen])

  useEffect(() => {
    if (initialContact.id !== undefined) {
      setOptions([initialContact]);
      setSelectedContact(initialContact);
      setRenderInitialContact(true)
    }
  }, [initialContact]);

  useEffect(() => {
    if (initialNumber) {
      const fetchContacts = async () => {
        try {
          let contacts = []
          contacts = await api.get("contacts", {
            params: { searchParam: initialNumber },
          });
          if (!contacts.data?.contacts?.length) {
            contacts = await api.get("contacts", {
              params: { searchParam: initialNumber.substring(4) },
            });
          }
          if (!contacts.data?.contacts?.length) {
            contacts = await api.get("contacts", {
              params: { searchParam: initialNumber.substring(5) },
            });
          }
          if (contacts.data?.contacts?.length > 0) {
            setOptions(contacts.data?.contacts)
            setSelectedContact(contacts.data?.contacts[0])
            setRenderInitialContact(true)
            setLoading(false);
          } else {
            setContactModalOpen(true)
            setNewContact({ number: initialNumber, name: initialNumber })

          }
        } catch (err) {
          setLoading(false);
          toastError(err);
        }
      };
      fetchContacts();
    }
  }, [initialNumber]);

  useEffect(() => {
    if (initialQueue?.id !== undefined) {
      setSelectedQueue(initialQueue?.id);
    }
    if (user?.queues?.length && selectedQueue === "") {
      setSelectedQueue(user?.queues[0]?.id)
    }
  }, [initialQueue]);

  useEffect(() => {
    if (!modalOpen || searchParam.length < 3) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchContacts = async () => {
        try {
          const { data } = await api.get("contacts", {
            params: { searchParam },
          });
          setOptions(data.contacts);
          setLoading(false);
        } catch (err) {
          setLoading(false);
          toastError(err);
        }
      };

      fetchContacts();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, modalOpen]);

  const handleClose = () => {
    onClose();
    setSearchParam("");
    setSelectedContact(null);
  };

  const handleSaveTicket = async (contactId) => {
    if (!contactId) return;
    if (selectedQueue === "") {
      toast.warning("Selecione uma fila");
      return;
    }
    setLoading(true);
    try {
      const queueId = selectedQueue !== "" ? selectedQueue : null;
      const { data: ticket } = await api.post("/tickets", {
        contactId: contactId,
        queueId,
        userId: user.id,
        status: "open",
        whatsappId
      });
      onClose(ticket);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  };

  const handleSelectOption = (e, newValue) => {
    if (newValue?.number) {
      setSelectedContact(newValue);
    } else if (newValue?.name) {
      setNewContact({ name: newValue.name });
      setContactModalOpen(true);
    }
  };

  const handleCloseContactModal = () => {
    setContactModalOpen(false);
  };

  const handleAddNewContactTicket = (contact) => {
    setRenderInitialContact(true)
    setSelectedContact(contact)
    setOptions([contact])
    //handleSaveTicket(contact.id);
  };

  const createAddContactOption = (filterOptions, params) => {
    const filtered = filter(filterOptions, params);

    if (params.inputValue !== "" && !loading && searchParam.length >= 3) {
      filtered.push({
        name: `${params.inputValue}`,
      });
    }

    return filtered;
  };

  const renderOption = (option) => {
    if (option.number) {
      return `${option.name} - ${option.number}`;
    } else {
      return `${i18n.t("newTicketModal.add")} ${option.name}`;
    }
  };

  const renderOptionLabel = (option) => {
    if (option.number) {
      return `${option.name} - ${option.number}`;
    } else {
      return `${option.name}`;
    }
  };

  const renderContactAutocomplete = () => {
    if (!renderInitialContact) {
      return (
        <Grid xs={12} item>
          <Autocomplete
            id="newTicketModalFormContact"
            fullWidth
            options={options}
            loading={loading}
            clearOnBlur
            autoHighlight
            freeSolo
            clearOnEscape
            getOptionLabel={renderOptionLabel}
            renderOption={renderOption}
            filterOptions={createAddContactOption}
            onChange={(e, newValue) => handleSelectOption(e, newValue)}
            renderInput={(params) => (
              <TextField
                {...params}
                label={i18n.t("newTicketModal.fieldLabel")}
                variant="outlined"
                autoFocus
                id="newTicketModalFormContactItem"
                onChange={(e) => setSearchParam(e.target.value)}
                onKeyPress={(e) => {
                  if (loading || !selectedContact) return;
                  else if (e.key === "Enter") {
                    handleSaveTicket(selectedContact.id);
                  }
                }}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <React.Fragment>
                      {loading ? (
                        <CircularProgress color="inherit" size={20} />
                      ) : null}
                      {params.InputProps.endAdornment}
                    </React.Fragment>
                  ),
                }}
              />
            )}
          />
        </Grid>
      );
    } else {
      return (
        <Grid xs={12} item>
          <h3>
            {selectedContact?.name || "Nome não informado"}
          </h3>
          <p>
            {selectedContact?.number || "Número não informado"}
          </p>
        </Grid>
      );
    }
    return null;
  };

  return (
    <>
      <ContactModal
        open={contactModalOpen}
        initialValues={newContact}
        onClose={handleCloseContactModal}
        onSave={handleAddNewContactTicket}
      />
      <Dialog open={modalOpen} onClose={handleClose}>
        <DialogTitle id="form-dialog-title">
          {i18n.t("newTicketModal.title")}
        </DialogTitle>
        <DialogContent dividers>
          <Grid style={{ width: 300 }} container spacing={2}>
            {renderContactAutocomplete()}
            <Grid xs={12} item>
              <Select
                fullWidth
                displayEmpty
                id="newTicketModalFormQueue"
                variant="outlined"
                value={selectedQueue}
                onChange={(e) => {
                  setSelectedQueue(e.target.value);
                }}
                MenuProps={{
                  anchorOrigin: {
                    vertical: "bottom",
                    horizontal: "left",
                  },
                  transformOrigin: {
                    vertical: "top",
                    horizontal: "left",
                  },
                  getContentAnchorEl: null,
                }}
                renderValue={() => {
                  if (selectedQueue === "") {
                    return "Selecione uma fila";
                  }
                  const queue = user.queues.find((q) => q.id === selectedQueue);
                  return queue.name;
                }}
              >
                {user.queues?.length > 0 &&
                  user.queues?.map((queue, key) => (
                    <MenuItem dense key={key} value={queue.id}>
                      <ListItemText primary={queue.name} />
                    </MenuItem>
                  ))}
              </Select>
            </Grid>
          </Grid>
          <Grid>
            <Grid style={{ marginTop: 14 }}>
              <SelectGeneric
                label={"Selecionar Conexão"}
                route={"whatsapp"}
                value={defaultWhatsappId}
                onChange={(e) => { setWhatsappId(e) }}

                fullWidth

              />

            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button
            id="newTicketModal.buttons.cancel"
            onClick={handleClose}
            color="secondary"
            disabled={loading}
            variant="outlined"
          >
            {i18n.t("newTicketModal.buttons.cancel")}
          </Button>
          <ButtonWithSpinner
            id="newTicketModal_buttons_ok"
            variant="contained"
            type="button"
            disabled={!selectedContact}
            onClick={() => handleSaveTicket(selectedContact.id)}
            color="primary"
            loading={loading}
          >
            {i18n.t("newTicketModal.buttons.ok")}
          </ButtonWithSpinner>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default NewTicketModal;
