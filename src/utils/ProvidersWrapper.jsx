import { Suspense } from "react";
import Loading from "../components/Loading";

const ProvidersWrapper = (Component, providers = []) => {
  return (props) => {
    let WrappedComponent = <Component {...props} />;
    providers.reverse().forEach((Provider) => {
      WrappedComponent = <Provider>{WrappedComponent}</Provider>;
    });
    return <Suspense fallback={<Loading />}>{WrappedComponent}</Suspense>;
  };
};

export default ProvidersWrapper;
