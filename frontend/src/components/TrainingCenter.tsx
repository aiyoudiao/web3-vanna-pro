import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { chatApi } from "@/services/api";
import { Loader2 } from "lucide-react";

const TrainingCenter: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [ddl, setDdl] = useState("");
  const [doc, setDoc] = useState("");
  const [question, setQuestion] = useState("");
  const [sql, setSql] = useState("");

  const handleTrainDdl = async () => {
    if (!ddl.trim()) return;
    setLoading(true);
    try {
      await chatApi.trainDdl(ddl);
      toast.success("DDL trained successfully");
      setDdl("");
    } catch (error) {
      toast.error("Failed to train DDL");
    } finally {
      setLoading(false);
    }
  };

  const handleTrainDoc = async () => {
    if (!doc.trim()) return;
    setLoading(true);
    try {
      await chatApi.trainDoc(doc);
      toast.success("Documentation trained successfully");
      setDoc("");
    } catch (error) {
      toast.error("Failed to train documentation");
    } finally {
      setLoading(false);
    }
  };

  const handleTrainQA = async () => {
    if (!question.trim() || !sql.trim()) return;
    setLoading(true);
    try {
      await chatApi.trainQuestionSql(question, sql);
      toast.success("Q&A pair trained successfully");
      setQuestion("");
      setSql("");
    } catch (error) {
      toast.error("Failed to train Q&A pair");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Knowledge Training Center</CardTitle>
        <CardDescription>
          Add domain knowledge to improve SQL generation accuracy. Changes take
          effect immediately.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="ddl" className="w-full">
          <TabsList className="flex w-full border-b bg-transparent p-0 rounded-none h-auto gap-2">
            <TabsTrigger
              value="ddl"
              className="rounded-none border-b-2 border-transparent px-2 py-2 text-sm font-medium text-muted-foreground transition-all hover:text-primary data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              DDL (Schema)
            </TabsTrigger>
            <TabsTrigger
              value="doc"
              className="rounded-none border-b-2 border-transparent px-2 py-2 text-sm font-medium text-muted-foreground transition-all hover:text-primary data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              Documentation
            </TabsTrigger>
            <TabsTrigger
              value="qa"
              className="rounded-none border-b-2 border-transparent px-2 py-2 text-sm font-medium text-muted-foreground transition-all hover:text-primary data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              Q&A Examples
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ddl" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="ddl">CREATE TABLE Statement</Label>
              <Textarea
                id="ddl"
                placeholder="CREATE TABLE users (id INT, name VARCHAR(100)...);"
                className="min-h-[200px] font-mono"
                value={ddl}
                onChange={(e) => setDdl(e.target.value)}
              />
            </div>
            <Button onClick={handleTrainDdl} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Train DDL
            </Button>
          </TabsContent>

          <TabsContent value="doc" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="doc">Business Logic / Documentation</Label>
              <Textarea
                id="doc"
                placeholder="The fiscal year starts in April. 'Revenue' is calculated as..."
                className="min-h-[200px]"
                value={doc}
                onChange={(e) => setDoc(e.target.value)}
              />
            </div>
            <Button onClick={handleTrainDoc} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Train Documentation
            </Button>
          </TabsContent>

          <TabsContent value="qa" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="question">Natural Language Question</Label>
              <Input
                id="question"
                placeholder="What are the top selling products?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sql">Correct SQL Query</Label>
              <Textarea
                id="sql"
                placeholder="SELECT product_name, SUM(sales) FROM products GROUP BY product_name ORDER BY SUM(sales) DESC LIMIT 10;"
                className="min-h-[100px] font-mono"
                value={sql}
                onChange={(e) => setSql(e.target.value)}
              />
            </div>
            <Button onClick={handleTrainQA} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Train Example
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default TrainingCenter;
