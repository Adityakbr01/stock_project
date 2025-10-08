"use client";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Plan } from "@/hooks/TanStack/queries/payment/planQuery";
import { Loader2 } from "lucide-react";



interface PlanCardProps {
    plan: Plan;
    handleSubscribe: (planId: string) => void;
    isCreatingOrder: boolean;
    isVerifying: boolean;
}

const PlanCard = ({ plan, handleSubscribe, isCreatingOrder, isVerifying }: PlanCardProps) => {
    return (
        <Card key={plan._id} className="flex flex-col justify-between">
            <CardHeader>
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                <div>
                    <span className="text-2xl font-semibold">₹{(plan.price / 100).toFixed(2)}</span>{" "}
                    <span className="text-sm text-muted-foreground">/ {plan.period}</span>
                </div>

                <ul className="list-disc pl-4 text-sm text-muted-foreground space-y-1">
                    {plan.features.map((feature, index) => (
                        <li key={index}>{feature}</li>
                    ))}
                </ul>

                <Button
                    className="w-full mt-4"
                    disabled={isCreatingOrder || isVerifying}
                    onClick={() => handleSubscribe(plan._id)}
                >
                    {isCreatingOrder || isVerifying ? (
                        <Loader2 className="animate-spin w-4 h-4 mr-2" />
                    ) : (
                        "Subscribe"
                    )}
                </Button>
            </CardContent>
        </Card>
    );
};

export default PlanCard;
