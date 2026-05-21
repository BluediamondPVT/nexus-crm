import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Users, Activity } from "lucide-react";

export default function DashboardPage() {
  const stats = [
    {
      title: "Total Revenue",
      value: "$45,231.89",
      icon: DollarSign,
      trend: "+20.1% from last month",
    },
    {
      title: "Active Contacts",
      value: "2,350",
      icon: Users,
      trend: "+180 new this week",
    },
    {
      title: "Deals Closed",
      value: "432",
      icon: Activity,
      trend: "+19% conversion rate",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-gray-900">
          Dashboard
        </h2>
        <p className="text-gray-500 mt-2">
          Welcome back! Here's an overview of your CRM.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card
              key={i}
              className="shadow-sm border-gray-100 hover:shadow-md transition-shadow duration-200"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {stat.value}
                </div>
                <p className="text-xs text-green-600 font-medium mt-1">
                  {stat.trend}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tu aage yahan graphs ya tables add kar sakta hai */}
      <div className="mt-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm h-96 flex items-center justify-center text-gray-400">
        [Chart Component Placeholder]
      </div>
    </div>
  );
}
