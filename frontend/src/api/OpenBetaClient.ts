import { ApolloClient, HttpLink, InMemoryCache, from } from "@apollo/client";
import { onError } from "@apollo/client/link/error";
import getConfig from "next/config";

const { publicRuntimeConfig } = getConfig();
const uri: string = process.env.NEXT_PUBLIC_OPENBETA_SERVER ?? "";
const httpLinkPro = new HttpLink({
  uri: uri,
});

const errorLink = onError(({ graphQLErrors, networkError, ...rest }) => {
  console.error("#################### GQL Error  ####################");

  if (graphQLErrors != null) {
    graphQLErrors?.forEach(({ message, locations, path }) => {
      console.error({
        message: message,
        locations: locations,
        path: path,
      });
    });
  }

  if (networkError != null) {
    console.error("#################### Network error  ####################");

    console.error({
      name: networkError.name,
      detail: JSON.stringify(networkError),
    });
  }
});

export const graphqlClient = new ApolloClient({
  link: from([errorLink, httpLinkPro]),
  cache: new InMemoryCache({
    addTypename: true,
    typePolicies: {
      // ...
    },
  }),
  ssrMode: false,
});
