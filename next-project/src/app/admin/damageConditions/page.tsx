"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@radix-ui/react-label";
import { Pencil, Plus, Trash2 } from "lucide-react";
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";
import { toast } from "sonner";

export default function ConditionPage() {
  const [open, setOpen] = useState(false);

  // 🔥 Dummy Storage Data
  const [storageList] = useState([
    {
      id: 1,
      brand: "Iphone",
      model: "iPhone 15 Pro",
      storage: "256GB",
    },
    {
      id: 2,
      brand: "Samsung",
      model: "Samsung Pro",
      storage: "128GB",
    },
  ]);

  const [conditionData, setConditionData] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState<any>([]);

  const [selectedStorage, setSelectedStorage] = useState("");
  const [conditions, setConditions] = useState([
    { condition: "", percentage: "" },
  ]);
  const [showData, setShowData] = useState<any>([]);
  const [formData, setFormData] = useState({
    id: "",
    storecd: "",
    condition: "",
    percent: "",
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchStorageDropdwon = async () => {
    try {
      const res = await api.get(`${BaseUrl}/admin/getAllStorage`);
      setShowDropdown(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  ////////////////////// ADD NEW CONDITION ROW //////////////////////
  const addConditionRow = () => {
    setConditions([...conditions, { condition: "", percentage: "" }]);
  };

  ////////////////////// REMOVE ROW //////////////////////
  const removeConditionRow = (index: number) => {
    const updated = conditions.filter((_, i) => i !== index);
    setConditions(updated);
  };

  ////////////////////// HANDLE CHANGE //////////////////////
  const handleChange = (index: number, field: string, value: string) => {
    const updated = [...conditions];
    updated[index][field] = value;
    setConditions(updated);
  };

  ////////////////////// SAVE //////////////////////
  const handleSave = async () => {
    if (!formData.storecd || !formData.condition || !formData.percent) {
      return toast.error("All Fields Are Required");
    }
    try {
      const payload = {
        storecd: formData.storecd,
        condition: formData.condition,
        percent: formData.percent,
      };
      let response;
      if (formData.id) {
        response = await api.put(
          `${BaseUrl}/admin/condition/${formData.id}`,
          payload,
        );
        toast.success("Conditon Updated Successfully");
      } else {
        response = await api.post(`${BaseUrl}/admin/condition`, payload);
        toast.success("Conditon Add Successfully");
      }
      if (response.data) {
        setFormData({
          id: "",
          condition: "",
          storecd: "",
          percent: "",
        });
        fetchAllData();
        setOpen(false);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAllData = async () => {
    try {
      const response = await api.get(`${BaseUrl}/admin/getAllCondition`);
      console.log("got ", response);
      const data = response.data;
      setShowData(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditBrand = async (code: any) => {
    try {
      const response = await api.get(`${BaseUrl}/admin/condition/${code._id}`);
      const data = response.data;
      fetchStorageDropdwon();
      setFormData({
        id: data._id,
        storecd: data.storecd,
        condition: data.condition,
        percent: data.percent,
      });
      setOpen(true);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDelete = async (id: any) => {
    try {
      const response = await api.delete(`${BaseUrl}/admin/condition/${id}`);
      if (response.data) {
        toast.success("Record Deleted SuccessFully");
      }
      fetchAllData();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="container mx-auto py-10 space-y-6">
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle>Manage Conditions</CardTitle>
            <CardDescription>
              Add condition with percentage based on storage
            </CardDescription>
          </div>

          <Button
            onClick={() => {
              setOpen(true);
              fetchStorageDropdwon();
            }}
          >
            Add Condition
          </Button>
        </CardHeader>
      </Card>

      {/* TABLE */}
      {/* <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Brand</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Storage</TableHead>
                <TableHead>Condition</TableHead>
                <TableHead>Percentage</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {showData.length > 0 ? (
                <>
                  {showData.map((item: any) => {
                    <TableRow key={item._id}>
                      <TableCell>{item?.brand}</TableCell>
                      <TableCell>{item?.model}</TableCell>
                      <TableCell>{item?.storage}</TableCell>
                      <TableCell>{item.condition}</TableCell>
                      <TableCell>{item.percent}%</TableCell>
                    </TableRow>;
                  })}
                </>
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={2}
                    className="text-center text-muted-foreground py-6"
                  >
                    No brands found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card> */}
      <Card className="">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Brand</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Storage</TableHead>
                <TableHead className="">Condition</TableHead>
                <TableHead className="">Percentage</TableHead>
                <TableHead className="">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {showData.length > 0 ? (
                showData.map((code: any) => (
                  <TableRow key={code._id}>
                    <TableCell>{code?.brandName}</TableCell>
                    <TableCell>{code?.modelName}</TableCell>
                    <TableCell>{code?.storage}</TableCell>
                    <TableCell className="font-medium">
                      {code.condition}
                    </TableCell>
                    <TableCell className="font-medium">
                      {code.percent}%
                    </TableCell>

                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-green-100 cursor-pointer"
                        onClick={() => handleEditBrand(code)}
                      >
                        <Pencil className="w-4 h-4 text-green-500" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-red-100 cursor-pointer"
                        onClick={() => handleDelete(code._id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={2}
                    className="text-center text-muted-foreground py-6"
                  >
                    No brands found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* DIALOG */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Add Condition</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Select Storage */}
            <div className="flex flex-col gap-2">
              <Label>Select Storage *</Label>
              <Select
                value={formData.storecd}
                onValueChange={(value) => {
                  setFormData({ ...formData, storecd: value });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Storage" />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  className="w-[var(--radix-select-trigger-width)] bg-gray-50 max-h-40"
                >
                  {showDropdown.map((item: any) => (
                    <SelectItem
                      key={item._id}
                      value={item.storecd}
                      className="max-h-48"
                    >
                      {item.brand} - {item.model} - {item.storage}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 items-center">
              <div className="flex flex-col gap-2 w-full">
                <Label>Condition</Label>
                <Input
                  placeholder="Example: Excellent"
                  value={formData.condition}
                  onChange={(e) =>
                    setFormData({ ...formData, condition: e.target.value })
                  }
                />
              </div>

              <div className="flex flex-col gap-2 w-full">
                <Label>Percentage</Label>
                <Input
                  placeholder="Example: 90"
                  type="number"
                  value={formData.percent}
                  onChange={(e) =>
                    setFormData({ ...formData, percent: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={handleSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
