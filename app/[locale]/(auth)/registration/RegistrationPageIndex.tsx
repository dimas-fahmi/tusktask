"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import { RENDERABLE_REGISTRATION_STEP } from "@/src/app/registrationPhase/renderable";
import route from "@/src/app/route";
import { useMyData } from "@/src/hooks/useMyData";
import { useRegistrationStep } from "@/src/hooks/useRegistrationStep";
import AuthContentSkeleton from "../components/AuthContentSkeleton";

const RegistrationPageIndex = () => {
  const [current, setCurrent] = useRegistrationStep(
    useShallow((s) => [s.current, s.setCurrent]),
  );

  const { data: myData, isPending, isFetching } = useMyData();

  const router = useRouter();

  useEffect(() => {
    if (isFetching || isPending) return;

    if (myData?.registrationStep === "completed") {
      return router.push(route.app());
    }

    if (!current && myData) {
      setCurrent(myData?.registrationStep);
    }
  }, [myData, isPending, isFetching, current, setCurrent, router]);

  const Render = current ? RENDERABLE_REGISTRATION_STEP[current] : null;

  return (
    <AnimatePresence mode="wait">
      {Render ? (
        <m.div
          key={current}
          initial={{ opacity: 0, y: -5, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 5, scale: 0.9 }}
        >
          <Render />
        </m.div>
      ) : (
        <m.div
          key={"auth-skeleton"}
          initial={{ opacity: 0, y: -5, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 5, scale: 0.9 }}
        >
          <AuthContentSkeleton />
        </m.div>
      )}
    </AnimatePresence>
  );
};
export default RegistrationPageIndex;
